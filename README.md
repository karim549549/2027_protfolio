# 2027_protfolio

Karim Khaled's 2027 portfolio: a horizontal page of large type over floating particles.

## Run it

```bash
pnpm install
pnpm dev
```

To show an email address in the contact section, set `CONTACT_EMAIL` in `.env.local`
(and in the hosting provider's environment variables).

## Where things are

- `src/content/portfolio.ts`: all the text, projects, skills and links
- `src/components/particle-field.tsx`: the floating particles behind the page (2D canvas)
- `src/components/section-trail.tsx`: the progress bar, a particle stream that follows the current section
