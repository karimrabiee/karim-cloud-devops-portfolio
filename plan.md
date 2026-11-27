# Portfolio redesign plan

## Implementation

This is a lightweight Vite static site. The redesign keeps the existing dark cloud-control-plane identity and improves the information architecture without adding a backend, tracking, or runtime secrets. Content remains grounded in Karim Rabie Eladl's supplied CV, public repositories, certifications, and freelance web operations experience.

The homepage will add a clear downloadable ATS resume CTA, stronger project case studies with architecture diagrams for every featured project, and an Engineering Signals section framed around repeatability, identity, boundaries, feedback, failure thinking, and cost awareness. Each project will distinguish what was built, what was validated, and what remains a design boundary.

Technical improvements include corrected canonical and sitemap URLs for the current Cloudflare Pages origin, Open Graph/Twitter metadata, a social preview asset, a web app manifest, a synchronized route manifest, keyboard-safe mobile navigation and project disclosure controls, focus visibility, reduced-motion handling, lazy-safe CSS-only motion, and a clean Vite build.

The ATS resume will be generated as a single-page Typst PDF from only the supplied CV content and stored under `public/karim-rabie-eladl-resume.pdf`, with the source retained under `resume/` for maintenance.

## Project structure

- `index.html`: semantic page structure, metadata, sections, project diagrams, and links.
- `styles.css`: visual system, responsive layout, diagrams, motion, focus, and reduced-motion rules.
- `script.js`: mobile navigation, scroll state, reveal behavior, project filters, disclosures, and year.
- `public/`: favicon, social card, manifest, robots, sitemap, route manifest, and downloadable PDF.
- `resume/`: ATS resume source and build metadata.
- `plan.md` and `TODO.md`: implementation decisions and acceptance outcomes.

## Design direction

Three candidate styles were considered: editorial infrastructure console (0.06), brutalist terminal dossier (0.04), and quiet enterprise systems map (0.08). The selected direction is **quiet enterprise systems map**.

It uses a restrained dark navy canvas, cyan/amber signal colors, precise mono labels, and large editorial headlines. The page should feel like an operations interface translated into a human portfolio: calm, exact, evidence-led, and not over-decorated. Signature elements are the live system map, architectural cards, and signal strips. Motion is subtle and purposeful: drifting cloud atmosphere, traveling data points, hover lift, and staged reveal, all disabled or simplified for reduced-motion users.

Brand essence: **Cloud engineering explained with proof, boundaries, and operational intent.** Personality: precise, grounded, dependable.

Brand voice uses direct evidence: “Proof over promises.” and “Results are project validation—not production guarantees.” CTAs are explicit and recruiter-friendly: “Download ATS resume”, “View repository”, and “See engineering signals”.

## Typography and interaction

Use the existing system sans stack plus monospace labels. Maintain strong contrast, visible keyboard focus, semantic buttons/links, descriptive labels for diagrams, and predictable disclosure behavior. Avoid claiming live production health where the site is only a portfolio; labels such as “design map” and “project validation” keep the presentation honest.
