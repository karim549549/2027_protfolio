# The Wheel

Karim Khaled's 2027 portfolio: full-screen sections of large type on a turning 3D wheel, over floating particles.

**[Spin it](https://2027-protfolio.vercel.app)**

![The portfolio turning on its wheel](docs/preview.webp)

## Run it

```bash
pnpm install
pnpm dev
```

## Where things are

- `src/content/portfolio.ts`: the name, projects, contact details and links
- `public/Karim_Khaled_CV.pdf`: the CV behind the download button
- `src/components/section-scroller.tsx`: turns the wheel of full-screen sections
- `public/previews/`: a short recording of each project's site
- `src/components/cursor-preview.tsx`: the window that follows the cursor and plays those recordings
- `src/components/custom-cursor.tsx`: the mouse pointer and its tail of particles
- `src/components/project-scenes.tsx`: the small animated scene beside each project
- `src/components/pushing-name.tsx`: the name, whose letters push each other
- `src/components/poster.tsx`: the "Let's work together" poster
- `src/components/wheel.tsx`: curls the page around the wheel, and draws its surface and the floating particles (2D canvas)
- `src/lib/cylinder.ts`: the curve itself: how round the wheel is and how far it steps back
