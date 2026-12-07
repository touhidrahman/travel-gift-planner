# Gift Planner

Vue 3 + Vite + Tailwind CSS gift planning app.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:4200
pnpm test
pnpm build
```

## Deploy to Cloudflare Pages

The project is configured in `wrangler.toml` with the Pages project name
`gift-planner` and build output `dist`. `public/_redirects` provides the SPA
fallback to `index.html`.

### From the CLI

```bash
pnpm install
pnpm exec wrangler login
pnpm deploy:pages
```

`pnpm preview:pages` builds and serves the production output locally with the
Workers/Pages runtime.

### With Cloudflare Git integration

Import the repository in the Cloudflare dashboard and use:

- Build command: `pnpm build`
- Build output directory: `dist`
- Node version: 22 (supported by Vite 7; set `NODE_VERSION` if the default is older)

The project name can be changed in `wrangler.toml`.
