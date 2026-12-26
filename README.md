# 2027_protfolio

Karim Khaled's 2027 portfolio: full-screen sections of large type on a turning 3D wheel, over floating particles.

## Run it

```bash
pnpm install
pnpm dev
```

## Where things are

- `src/content/portfolio.ts`: the name, projects, contact details and links
- `public/Karim_Khaled_CV.pdf`: the CV behind the download button
- `public/projects/`: a thumbnail (`<id>.webp`) and a hover preview (`<id>-clip.webp`) for each project
- `src/components/section-scroller.tsx`: turns the wheel of full-screen sections
- `src/components/poster.tsx`: the "Let's work together" poster
- `src/components/particle-field.tsx`: the floating particles behind the page (2D canvas)
- `src/components/section-trail.tsx`: the particle swarm that marks the current section in the progress bar
