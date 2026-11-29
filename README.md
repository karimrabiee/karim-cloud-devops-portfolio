# Karim Rabie — Cloud & DevOps Portfolio

A fast, responsive personal portfolio for Karim Rabie, a Junior DevOps Engineer focused on AWS, Terraform, GitHub Actions, CI/CD, and secure cloud infrastructure.

The site is intentionally built as a lightweight static application. It has no backend, database, authentication, tracking dependency, or runtime secrets.

## Highlights

- Cloud-control-plane visual identity with a restrained dark navy, cyan, and amber system.
- Original Karim Rabie cloud/control-plane logo, favicon, and supplied portrait profile asset.
- Reference-inspired editorial homepage with availability status, track record, areas of work, and rotating capability line.
- CSS-only cloud and network motion with `prefers-reduced-motion` support.
- Recruiter-focused presentation of verified AWS and Terraform projects.
- Interactive project filtering and expandable engineering notes.
- Engineering Signals section covering repeatability, identity, boundaries, feedback, failure thinking, and cost awareness.
- Downloadable single-page ATS resume at `/Karim-Rabie-Eladl-Cloud-DevOps-Engineer-Resume.pdf`.
- Certification verification links through Credly.
- Responsive mobile navigation and layouts for desktop, tablet, and mobile.
- Semantic HTML, keyboard-visible focus states, secure external links, favicon, sitemap, robots rules, and Open Graph metadata.
- `reference-inspired-redesign-plan.md` and `manus-reference-inspired-redesign-prompt.md` document the merge direction and reusable execution brief.

## Technology

- Semantic HTML5
- Modern CSS
- Vanilla JavaScript
- Vite 6
- GitHub Actions
- GitHub Pages or Cloudflare Pages

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000` in a browser.

## Build and preview production output

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Deploy to GitHub Pages

The repository includes `.github/workflows/deploy.yml` for automatic deployment.

1. Create a GitHub repository named `karimcloud` under the `karimrabiee` account, or use another repository name.
2. Push the project to the repository's `main` branch.
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.
4. Every push to `main` will build and deploy the site.

If the repository name is not `karimcloud`, update the canonical URL, Open Graph URL, and sitemap URL in `index.html`, `public/robots.txt`, and `public/sitemap.xml`.

Expected URL for the default repository name:

```text
https://karimrabiee.github.io/karimcloud/
```

## Deploy to Cloudflare Pages

Use the same repository with these settings:

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: `20`
- Environment variables: none

## Repository structure

```text
.
├── .github/workflows/deploy.yml  # GitHub Pages deployment
├── public/                       # Logo, portrait, favicon, resume, sitemap, robots, route metadata
├── index.html                    # Page structure and SEO metadata
├── styles.css                    # Design system, responsive layout, motion
├── script.js                     # Navigation, filters, expandable project notes
├── vite.config.js                # Relative asset paths for Pages deployments
├── package.json                  # Scripts and pinned build dependency
└── README.md                     # Project and deployment documentation
```

## Content integrity

The portfolio uses only the professional information supplied for Karim Rabie: public profile links, certifications, education, freelance background, and independently built technical projects. It does not claim seniority, employment, customer testimonials, production guarantees, repository activity, or unsupported deployment metrics.

A single-page ATS CV is included at `public/Karim-Rabie-Eladl-Cloud-DevOps-Engineer-Resume.pdf`, with the previous lowercase filename retained as a compatibility alias.

## Customization before publishing

Confirm the final GitHub repository name and update the canonical URL and sitemap if needed. Replace the placeholder production URL only after the repository is created. Review the public email address and profile links before making the repository public.

## License

The source code and visual design are personal portfolio materials for Karim Rabie. Do not reuse the personal content, certification links, or branding as your own.

# karim-cloud-devops-portfolio
Professional Cloud &amp; DevOps Engineering Portfolio
