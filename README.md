# Sameer's portfolio

## Live visitor counter setup

The counter keeps one shared total page-visit count in Cloudflare Durable Object storage. It stores only the integer total; it does not save visitor IP addresses or browser identifiers. Each page load increases the total once.

1. Install Node.js, sign in to a Cloudflare account, and run `npx wrangler login` from this folder.
2. In `wrangler.toml`, replace `https://YOUR-SITE-DOMAIN.example` with the exact origin of the deployed portfolio. Include the scheme and port if needed, with no trailing slash. Multiple origins may be separated by commas.
3. Deploy the counter with `npx wrangler deploy`.
4. Copy the deployed Worker URL. Set the `visitor-counter-url` meta tag's `content` in `index.html` to that URL, for example `https://sameer-portfolio-counter.<your-account>.workers.dev`.
5. Deploy the portfolio again. The public portfolio will record visits in the background.

The Worker only accepts browser requests from the configured origins. The counter endpoint is public by design, so it represents page visits and is not protected against deliberate automated requests.

Run the counter tests with `node --test worker.test.mjs`.

## Project pages

The `projects/` folder is ready for your own project files. Add one folder per project and put its page and related files inside.

To add a project manually:

1. Create a lowercase, hyphen-separated folder under `projects/`, such as `projects/my-project/`.
2. Add your project page as `projects/my-project/index.html`.
3. Link shared styles with `../../style.css`. Put project-specific images or files in an optional `assets/` subfolder.
4. Add a project card linking to `./projects/my-project/` in the homepage's Projects section.
