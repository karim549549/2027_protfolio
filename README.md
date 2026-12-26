# 2027_protfolio

Karim Khaled's 2027 portfolio: full-screen sections of large type over floating particles.

## Run it

```bash
pnpm install
pnpm dev
```

To show an email address in the contact section, set `CONTACT_EMAIL` in `.env.local`
(and in the hosting provider's environment variables).

## Where things are

- `src/content/portfolio.ts`: the name, projects and links
- `public/projects/`: a thumbnail (`<id>.webp`) and a hover preview (`<id>-clip.webp`) for each project
- `src/components/section-scroller.tsx`: moves between the full-screen sections
- `src/components/particle-field.tsx`: the floating particles behind the page (2D canvas)
- `src/components/section-trail.tsx`: the particle swarm that marks the current section in the progress bar
