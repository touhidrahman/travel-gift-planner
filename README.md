# Gift Planner

Vue 3 + Vite + Tailwind CSS gift planning app.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:4200
pnpm test
pnpm build
```

## Deploy to Cloudflare

`wrangler.toml` deploys the built `dist` folder as Cloudflare Workers static
assets. This is what `wrangler deploy` uses, including Cloudflare's Git
integration. SPA routing is handled by the `not_found_handling` setting in
`wrangler.toml`, so no `_redirects` file is needed.

### Git integration

Import the repository in the Cloudflare dashboard and use:

- Build command: `pnpm build`
- Deploy command: `npx wrangler deploy`
- Node version: 22 (supported by Vite 7; set `NODE_VERSION` if the default is older)

The Worker/project name is `travel-gift-planner` in `wrangler.toml`; change it there if
needed.

### From the CLI

```bash
pnpm install
pnpm exec wrangler login
pnpm deploy:worker
```

To deploy to Cloudflare Pages instead:

```bash
pnpm deploy:pages
```

For a Pages Git project, set the build command to `pnpm build` and the output
directory to `dist`. Do not also run `wrangler deploy` as the deploy command;
that is a Workers command and causes "Missing entry-point" errors.
