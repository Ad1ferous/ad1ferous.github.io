# Portfolio site

Static, dependency-free. No build step, no third-party requests, no trackers.

## Deploy

1. Create a public repository named exactly `ad1ferous.github.io`.
2. Upload these files, keeping the paths:
   - `index.html`
   - `404.html`
   - `robots.txt`
   - `assets/styles.css`
   - `assets/app.js`
3. Add an empty file named `.nojekyll` at the repository root.
4. Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch `main`, folder `/ (root)` → Save.
5. The site appears at `https://ad1ferous.github.io` within a few minutes.

## Privacy

`index.html` carries `<meta name="robots" content="noindex, nofollow">`. `robots.txt` deliberately
allows crawling so that the `noindex` directive can be read — do not add `Disallow: /`.
No phone, e-mail, address or date of birth is published. Contact is LinkedIn only.

## Editing content

All project, capability and metric content lives in the `PROJECTS`, `CAPS` and `MODELS`
arrays at the top of `assets/app.js`. The measured results table is also present as static
HTML in `index.html` so it stays readable without JavaScript.

## Forecast Lab

Synthetic series with illustrative models, clearly labelled as such in the UI. Real measured
coursework results are in the Results section. Lab settings, filters and palette are stored
in `localStorage` only; CSV and SVG export run entirely in the browser.
