# Review log

Review passes were done in specialist roles (design systems, cloud and DevOps, recruiter, content, accessibility, performance, SEO and security, release). These are simulated perspectives, not outside reviewers.

## Reference match
Built from the reference screenshots and design-system tokens: profile header card (identity, availability, CV with ATS tag, email, socials), icon sidebar with mono labels, white main card, blue-dot headings with underline bar, sticky segmented tabs, track record row, numbered areas of work, filter chips with counts, year-grouped journey, blog index with search and topic chips, topology page with Runtime / Build / External layers, numbered design-system index, corner triangle art, bottom dock below 991 px. Fonts differ (Poppins, DM Sans, DejaVu Mono) because Space Grotesk and the reference mono were not available offline. All code, copy, logo and content are Karim's own.

## Round 1: defects found and fixed
Badge images cropped in cards; icon oversized inside chips; blog covers rendered in a serif fallback; mobile header too tall; scrollable diagrams not keyboard-focusable; "Eight pages" copy wrong; RDS Multi-AZ listed without the dev/prod boundary; image project titled "Global" although multi-region is not deployed; live reduced-motion not followed; touch targets under 44 px; hero diagram unreadable at 390 px.

## Round 2: attack, and what remains
- Credly profile URL differs between the CV (`karim.rabie`) and the GitHub profile (`karim-rabie`). Verify before publishing. Individual badge links are exact.
- "Replies within 24h" is a promise only Karim can make.
- ISC2 Candidate badge has no date or certificate; it is labelled "not a certification".
- The CV PDF contains a phone number. Education dates (2022 to 2025) look short for the degree.
- The five blog posts are drafts written only from Karim's project facts. Read and edit them before publishing.
- Hero photo is the graduation-event photo, cropped. A plain portrait would be stronger.
- Not run here: real `vite build` (no network), Lighthouse, Safari, Firefox, screen readers. View transitions are progressive (Chromium, recent Safari).
- No EN/AR switch: it would need a full Arabic translation.

## Release rubric (0 to 3, honest)
Identity and trust 3 · Hiring proposition 3 · Evidence honesty 3 · Shell consistency 3 · Page hierarchy 3 · Mobile robustness 3 · Accessibility 2 · Diagram quality 3 · SEO 2 (needs a real deploy) · Performance and security 2 (needs measurement) · Reproducibility 2 (needs a real build) · Editorial quality 2 (posts need Karim's edit). Total 31/36.
