# GitHub Pages Deployment Guide

## Recommended method: GitHub Actions

This project is a Vite multi-page static site. Upload the **contents of the project root** to the root of the existing repository:

```text
karimrabiee/karim-cloud-devops-portfolio
```

Do not upload the outer ZIP folder as a nested directory. The repository root must directly contain:

```text
package.json
package-lock.json
vite.config.js
index.html
portfolio/index.html
resume/index.html
public/
.github/workflows/deploy.yml
```

Keep `.github/workflows/deploy.yml`. It installs dependencies, runs the Vite build, uploads `dist`, and deploys the result to GitHub Pages.

In GitHub:

1. Open the repository **Settings**.
2. Open **Pages**.
3. Under **Build and deployment**, choose **GitHub Actions**.
4. Upload or commit the project files to the repository's `main` branch.
5. Wait for the `Deploy portfolio` workflow to finish successfully.
6. Open:

```text
https://karimrabiee.github.io/karim-cloud-devops-portfolio/
```

The project is already configured for this repository subpath. Do not change the Vite `base: "./"` setting or convert the site to root-relative asset paths.

## Local verification before upload

From the project root:

```bash
npm ci
npm run verify
```

For a local production preview:

```bash
npm run build
npm run preview
```

## Manual fallback

If GitHub Actions is not used, run `npm run build` and publish the **contents of `dist/`** as the Pages artifact. Do not publish the source root directly through a branch-folder configuration unless the site is rebuilt first, because the source HTML references the Vite build output and the required copied assets.

## Troubleshooting

- **CSS or images are missing:** confirm the site is opened under `/karim-cloud-devops-portfolio/` and that the uploaded project includes `public/` and the workflow built `dist`.
- **The workflow does not run:** confirm `.github/workflows/deploy.yml` exists at exactly that path and that Pages is set to GitHub Actions.
- **A page returns 404:** confirm the corresponding folder and `index.html` were uploaded and that the workflow completed.
- **The CV is missing:** confirm `public/Karim_Rabie_Junior_DevOps_Engineer_CV.pdf` is present in the source and that the build copied it to `dist/`.
- **A stale version appears:** wait for the Pages deployment to finish and hard-refresh the browser after the workflow succeeds.

This workspace does not connect to GitHub or claim that the public deployment is complete. The manual upload and Pages setting are the remaining user actions.
