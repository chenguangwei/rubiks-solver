# Static public pages

Run `npm run build` and then `node scripts/check-pages.mjs`. The check reads the generated HTML without JavaScript and compares its titles, headings, metadata, links, FAQ answers and JSON-LD with the sitemap. No web service or network access is required for the build.

For a routing check, start `npm run preview -- --host 127.0.0.1 --port 4173` and run `node scripts/check-pages.mjs dist http://127.0.0.1:4173/` in another terminal. If using `VITE_BASE_PATH=/rubiks-solver/`, set it for both commands that use Vite and include the base path at the end of the preview URL.

The Vite plugin builds the initial English version from the same page metadata as the app. After loading, React replaces the initial content and applies the visitor's language. Query variants of the puzzle trail use one canonical page. Challenge dates, lesson progress and game codes stay out of the sitemap.

Vercel checks its filesystem before applying [conditional rewrites](https://vercel.com/docs/project-configuration/vercel-json#rewrites). The Vercel build moves the root document to `learn.html` so the rules in `vercel.json` can choose the correct document for `/?mode=...`. The regular Vite build keeps `index.html`. Static hosts without query rewrites serve the root document for query variants until the app loads.

When adding a public URL, update `src/seo.ts`, `scripts/public-pages.ts`, `public/sitemap.xml` and the corresponding Vercel rewrite together.
