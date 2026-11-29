import { readFileSync, writeFileSync } from 'node:fs';
import { globSync } from 'node:fs';

const files = globSync('**/index.html', { cwd: '.', exclude: ['dist/**', 'node_modules/**'] });
const mark = `<img class="brand-mark" src="/karim-mark.svg" alt="" width="34" height="34" />`;
const topAvatar = `<img class="top-avatar" src="/666.jpg" alt="" width="68" height="68" />`;
const topAvailability = `<div class="top-availability" aria-label="Availability"><small>AVAILABILITY</small><strong><i></i>Available for work</strong><strong class="top-project"><i></i>Available for projects</strong><span>Replies within 24h</span></div>`;
const downloadIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" /></svg>`;
const profileBrand = `<a class="profile-brand" href="/" aria-label="Karim Rabie, home"><img src="/karim-mark.svg" alt="" width="28" height="28" /><span>KR</span></a>`;

for (const file of files) {
  let html = readFileSync(file, 'utf8');
  const isHome = file === 'index.html';
  const root = isHome ? '' : '../';
  const cv = html.match(/href="([^"]+\.pdf)" download/)?.[1] || `${root}Karim_Rabie_Junior_DevOps_Engineer_CV.pdf`;

  html = html.replace(/<a class="brand" href="[^"]+" aria-label="Karim Rabie, home">[\s\S]*?<\/a>/, `<a class="brand" href="${root || './'}" aria-label="Karim Rabie, home">${mark}<span><strong>Karim</strong> Rabie<small>Junior DevOps Engineer</small></span></a>`);
  if (!html.includes('class="top-availability"')) {
    html = html.replace(/(<\/a>\s*<button class="icon-btn menu-toggle")/, `$1`);
    html = html.replace(/(<a class="brand"[\s\S]*?<\/a>\s*)/, `$1${topAvailability}\n      `);
  }
  html = html.replace(/<p class="availability"><span class="pulse" aria-hidden="true"><\/span>Available for work<\/p>\s*<p class="availability"><span class="pulse project-pulse" aria-hidden="true"><\/span>Available for projects<\/p>\s*<p class="reply-note">Replies within 24h<\/p>/, `<div class="availability-summary" aria-label="Availability"><p class="availability"><span class="pulse" aria-hidden="true"></span>Available for work</p><p class="availability"><span class="pulse project-pulse" aria-hidden="true"></span>Available for projects</p><p class="reply-note">Replies within 24h</p></div>`);
  if (!html.includes('class="profile-brand"')) {
    html = html.replace(/(<aside class="profile"[^>]*>\s*)/, `$1    ${profileBrand}\n`);
  }
  html = html.replace(/<a class="btn btn-primary" href="[^"]+\.pdf" download>\s*<svg[\s\S]*?<\/svg>\s*Download CV\s*<\/a>/g, `<a class="btn btn-primary" href="${cv}" download>${downloadIcon}Download CV</a>`);
  if (isHome) {
    html = html.replace('I graduated in 2025 from the Faculty of Computers and Artificial Intelligence at Damietta University, and I have focused on cloud and DevOps since. I like to build something by hand in the AWS Console first so I understand it, then rebuild it in Terraform and automate the deployment.', 'I am a 2025 Information Technology graduate from Damietta University, now focused on cloud infrastructure and DevOps. I start by understanding a service in the AWS Console, then turn that understanding into Terraform and an automated delivery path.');
    html = html.replace('I care about least-privilege access, no long-lived keys in pipelines, and writing down what a test actually proved. Cloud security is where I want to grow next, alongside core DevOps work.', 'My working principles are practical: least-privilege access, short-lived pipeline credentials, repeatable infrastructure, and evidence that explains what each test proved. I am building deeper expertise in cloud security alongside core DevOps work.');
    html = html.replace('Since December 2022 I have also worked as a freelance web developer, with six live Arabic business websites for clients in Riyadh and Jeddah. It taught me the parts that come after launch: DNS, SSL renewal, backups and rollback.', 'Since December 2022, I have also run six Arabic business websites for clients in Riyadh and Jeddah. That work taught me the operational discipline behind a live service: DNS, SSL renewal, backups, monitoring and rollback.');
    html = html.replace('Everything about DevOps on this page comes from my own projects and coursework.', 'The projects, diagrams and notes on this site are based on my own builds, coursework and verifiable repositories.');
  }
  writeFileSync(file, html);
}
console.log(`Normalized shared shell in ${files.length} route files.`);
