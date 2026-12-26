# 2027_protfolio

Karim Khaled's 2027 portfolio: one particle scene that changes shape as you scroll.

## Run it

```bash
pnpm install
pnpm dev
```

To show an email address in the contact section, set `CONTACT_EMAIL` in `.env.local`
(and in the hosting provider's environment variables).

## Where things are

- `src/content/portfolio.ts`: all the text, projects, skills and links
- `src/lib/particles/shapes.ts`: the particle shapes, generated in code
- `src/lib/particles/field.ts`: rendering and scroll behaviour (Three.js WebGPU, with a WebGL 2 fallback)
