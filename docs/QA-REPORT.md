# QA report (what was actually run)

Environment: Chromium via Playwright, against a simulated production build (public files at the root, `%VITE_SITE_URL%` replaced, `postbuild.mjs` and `check.mjs` executed). Real Vite could not be installed offline.

- `scripts/check.mjs`: 14 pages, all passed (links, anchors, aria-controls, canonical, og:url, sitemap, shell parts, CV link, alt text, no inline styles, no foreign text, first load about 156 KB uncompressed).
- Device matrix: 360, 390, 768, 991, 1024, 1280, 1440, 1920 px on all 14 pages: no horizontal overflow, one h1, no console errors or failed requests, no broken images, correct desktop or mobile shell, bottom-nav targets of at least 44 px, one active nav item.
- Features: portfolio filters and `#hash` filters, certificate and diagram lightbox, education filter, section tab scroll-spy, blog search and category filter, topology tracing, deployment walkthrough, terminal, live design tokens, theme persistence across pages, quick search, skip link, mobile More sheet and focus return, reduced motion.
- Not run: Lighthouse, WAVE, Safari, Firefox, screen readers, a real GitHub Pages deployment.
