# aldenbrown.dev

Alden Brown’s front-end engineering portfolio, with a career summary and four side projects: [Español / Faster](https://espanolfaster.online/), [Wax / Sync](https://wax-sync.app/), [Caromz](https://caromz.com/), and [720°](https://720degrees.win/). It uses HTML, CSS, JavaScript, and Vite.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

`npm test` checks the project links and artwork references. `npm run build` writes the production site to `dist/`. Run `npm run preview:cloudflare` to serve that build through Wrangler locally, or `npm run deploy:check` to validate the deployment without publishing.

## Deploy to Cloudflare Workers

This is a static-assets Worker: `wrangler.jsonc` points at `dist/`, and no Worker script, secrets, or storage bindings are required.

```sh
npx wrangler login
npm run deploy
```

For automatic deployments, connect this repo in Cloudflare under **Workers & Pages → Create application → Import a repository**. Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command. Once the site is deployed, you can add `aldenbrown.dev` as a [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) if its DNS zone is in the same Cloudflare account.

## Edit the portfolio

- `index.html` holds the site copy, links, project cards, and professional experience.
- `src/portfolio.css` controls the design and responsive layout.
- `public/hero-portrait-*.webp` contains the 480px and 960px hero photo variants.
- `public/projects/` contains the original SVG cover art for the four projects.
- `public/health.json` is a static endpoint for checking whether the deployed assets respond.
