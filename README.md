# pramit.gg

[![pramit.gg home page](docs/img/home.png)](https://pramit.gg)

my personal blog/journal/whatever

https://www.pramit.gg/post/why-i-bothered

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind. Supabase for posts,
auth and storage; Spotify for the music pages; OpenAI for the nightly collage,
the doodle captcha and the writing-room assistant; PostHog for analytics.
Deployed on Vercel.

## Running it

```bash
cp .env.example .env.local   # fill in the keys
npm install
npm run dev                  # http://127.0.0.1:3000
```

Posts live in Supabase, not in this repo. They are written in the owner-only
writing room at `/write`.

## Storage

One public Supabase bucket, `images`, holds all article media: images, MP4 and
HTML (plotly graphs), up to 100MB per file. The writing room uploads through
signed URLs. From the command line:

```bash
npm run media:upload -- --collection openaim /tmp/run.mp4 /tmp/poster.webp
```

This reads the service role key from `.env`, writes content-addressed objects
under `images/uploads/<collection>/`, and prints the public URL with
ready-to-paste Markdown. Re-running reuses the existing object. Article media
belongs in the bucket, not in `public/`.

## Scripts

- `npm run music:audio` measures how the library sounds from 30-second
  previews (needs ffmpeg) and writes the vectors to Supabase.
- `banner-experiments/` dry-runs and generates the nightly collage outside the
  app (`npx tsx banner-experiments/preview-prompts.ts`).
- `scripts/ship.sh` deploys any side project to `<name>.pramit.gg`. See
  [docs/subdomain-deploys.md](docs/subdomain-deploys.md).
