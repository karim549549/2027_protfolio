import * as THREE from "three/webgpu";
import {
  float,
  instancedBufferAttribute,
  mix,
  positionLocal,
  sin,
  smoothstep,
  uniform,
  uv,
  vec3,
} from "three/tsl";
import { createRandom, createShape, type ShapeName } from "./shapes";

type Stop = { shape: ShapeName; side: number; top: number };
type Placement = { x: number; y: number; scale: number };

const COLORS = { faience: "#22c3b6", sand: "#f6dfae", carnelian: "#ef5a34" };
const CAMERA_DISTANCE = 9;
const FIELD_OF_VIEW = 35;

/**
 * Draws one particle cloud that morphs between the shapes named by the page's
 * `[data-shape]` sections as they scroll past. Returns a cleanup function.
 */
export async function createParticleField(host: HTMLElement, yearDigits: string) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compact = matchMedia("(max-width: 767px)").matches;
  const count = compact ? 9000 : 22000;

  const renderer = new THREE.WebGPURenderer({ antialias: false, alpha: true });
  await renderer.init();
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.5 : 1.75));
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 60);
  camera.position.z = CAMERA_DISTANCE;

  const shapes = new Map<ShapeName, Float32Array>();
  const getShape = (name: ShapeName) => {
    const existing = shapes.get(name);
    if (existing) return existing;
    const created = createShape(name, count, yearDigits);
    shapes.set(name, created);
    return created;
  };

  const random = createRandom(27);
  const seeds = new Float32Array(count * 4);
  for (let index = 0; index < count; index++) {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    seeds.set([Math.cos(angle) * ring, Math.sin(angle) * ring, z, random()], index * 4);
  }

  const fromAttribute = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  const toAttribute = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  fromAttribute.setUsage(THREE.DynamicDrawUsage);
  toAttribute.setUsage(THREE.DynamicDrawUsage);

  const uProgress = uniform(0);
  const uTime = uniform(0);
  const uOpacity = uniform(0);

  const seed = instancedBufferAttribute<"vec4">(new THREE.InstancedBufferAttribute(seeds, 4), "vec4");
  const from = instancedBufferAttribute<"vec3">(fromAttribute, "vec3");
  const to = instancedBufferAttribute<"vec3">(toAttribute, "vec3");

  const delay = seed.w.mul(0.35);
  const progress = smoothstep(delay, delay.add(0.65), uProgress);
  const burst = sin(progress.mul(Math.PI)).mul(seed.w.mul(1.1).add(0.35));
  const drift = sin(uTime.mul(0.9).add(seed.w.mul(40))).mul(0.022);

  const material = new THREE.PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  material.positionNode = mix(from, to, progress).add(seed.xyz.mul(burst.add(drift)));
  // World units: about 2 to 5 pixels at the camera's distance.
  material.sizeNode = seed.w.pow(3).mul(0.07).add(compact ? 0.034 : 0.04);
  material.sizeAttenuation = true;

  const wave = sin(positionLocal.x.mul(1.1).add(positionLocal.y.mul(0.8)).add(uTime.mul(0.4)))
    .mul(0.5)
    .add(0.5)
    .add(seed.w.sub(0.5).mul(0.35));
  const faience = vec3(...new THREE.Color(COLORS.faience).toArray());
  const sand = vec3(...new THREE.Color(COLORS.sand).toArray());
  const carnelian = vec3(...new THREE.Color(COLORS.carnelian).toArray());
  material.colorNode = mix(
    mix(faience, sand, smoothstep(0.1, 0.5, wave)),
    carnelian,
    smoothstep(0.6, 0.95, wave),
  );
  const softDot = float(1).sub(smoothstep(0.32, 0.5, uv().sub(0.5).length()));
  material.opacityNode = softDot.mul(uOpacity);

  const cloud = new THREE.Sprite(material as unknown as THREE.SpriteMaterial);
  cloud.count = count;
  cloud.frustumCulled = false;
  scene.add(cloud);

  let stops: Stop[] = [];
  let viewHeight = 1;
  let viewWidth = 1;

  const measure = () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    viewHeight = 2 * CAMERA_DISTANCE * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
    viewWidth = viewHeight * camera.aspect;
    stops = [...document.querySelectorAll<HTMLElement>("[data-shape]")].map((section) => ({
      shape: section.dataset.shape as ShapeName,
      side: section.dataset.side === "left" ? -1 : 1,
      top: section.getBoundingClientRect().top + scrollY,
    }));
  };

  const place = (stop: Stop): Placement => {
    if (stop.shape === "scatter") return { x: 0, y: 0, scale: 1 };
    if (camera.aspect < 1) {
      // On narrow screens the shape scrolls with its section, so text never crosses it.
      const scrolled = THREE.MathUtils.clamp((scrollY - stop.top) / innerHeight, -1, 1);
      return {
        x: 0,
        y: viewHeight * (0.22 + scrolled),
        scale: Math.min(0.56, viewWidth / 4.6),
      };
    }
    return {
      x: stop.side * Math.min(viewWidth * 0.235, 2.9),
      y: 0,
      scale: Math.min(1, viewWidth / 10),
    };
  };

  /** Position along the list of shapes: 1.5 is halfway from the second to the third. */
  const readScroll = () => {
    const middle = scrollY + innerHeight / 2;
    return stops
      .slice(1)
      .reduce(
        (sum, stop) =>
          sum + THREE.MathUtils.smoothstep(middle, stop.top - innerHeight * 0.4, stop.top + innerHeight * 0.4),
        0,
      );
  };

  const pointer = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
  };

  measure();
  let current = readScroll();
  let loaded = "";
  let last = performance.now();

  const render = () => {
    const now = performance.now();
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (stops.length < 2) return;

    const target = readScroll();
    current = reducedMotion ? Math.round(target) : THREE.MathUtils.damp(current, target, 5, delta);
    const index = Math.min(Math.floor(current), stops.length - 2);
    const start = stops[index];
    const end = stops[index + 1];

    const pair = `${start.shape}>${end.shape}`;
    if (pair !== loaded) {
      fromAttribute.copyArray(getShape(start.shape)).needsUpdate = true;
      toAttribute.copyArray(getShape(end.shape)).needsUpdate = true;
      loaded = pair;
    }

    const blend = current - index;
    const eased = blend * blend * (3 - 2 * blend);
    const a = place(start);
    const b = place(end);
    cloud.position.set(
      THREE.MathUtils.lerp(a.x, b.x, eased),
      THREE.MathUtils.lerp(a.y, b.y, eased),
      0,
    );
    cloud.scale.setScalar(THREE.MathUtils.lerp(a.scale, b.scale, eased));
    uProgress.value = blend;

    // Scattered particles sit behind centred text, so they are dimmed there.
    const brightness = (stop: Stop) => (stop.shape === "scatter" ? 0.28 : 0.9);
    const opacity = THREE.MathUtils.lerp(brightness(start), brightness(end), eased);

    if (reducedMotion) {
      cloud.rotation.set(0.08, -0.35, 0);
      uOpacity.value = opacity;
    } else {
      uTime.value += delta;
      uOpacity.value = THREE.MathUtils.damp(uOpacity.value, opacity, 2.5, delta);
      const sway = Math.sin(uTime.value * 0.35) * 0.32 - 0.12;
      cloud.rotation.y = THREE.MathUtils.damp(cloud.rotation.y, sway + pointer.x * 0.7, 4, delta);
      cloud.rotation.x = THREE.MathUtils.damp(cloud.rotation.x, 0.08 + pointer.y * 0.35, 4, delta);
    }
    renderer.render(scene, camera);
  };

  // Section positions move when fonts load or text wraps, not only on resize.
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(document.body);
  addEventListener("resize", measure);
  addEventListener("pointermove", onPointerMove, { passive: true });
  await renderer.setAnimationLoop(render);

  return () => {
    resizeObserver.disconnect();
    removeEventListener("resize", measure);
    removeEventListener("pointermove", onPointerMove);
    void renderer.setAnimationLoop(null);
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
