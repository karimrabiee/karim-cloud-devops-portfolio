// The only allowed tags, series and projects. A post that uses anything else fails the build,
// so a typo never creates a new, empty topic hub. Add an entry here first, then use it in a post.

/** Tag slug -> label shown on the site. Keep 1-3 tags per post. */
export const TAGS = {
  terraform: 'Terraform',
  aws: 'AWS',
  'iam-security': 'IAM & Security',
  'github-actions': 'GitHub Actions',
  git: 'Git',
  'ci-cd': 'CI/CD',
  docker: 'Docker',
  testing: 'Testing',
  observability: 'Observability',
  'linux-bash': 'Linux & Bash',
  'python-fastapi': 'Python & FastAPI',
  automation: 'Automation',
};

/** Series labels. "Trick" takes a tool: `series: "Trick · Git"`. */
export const SERIES = ['INCIVRA Log', 'Broke & Fixed', 'Why I Chose', 'Field Notes', 'Learning Log'];
export const TRICK_TOOLS = ['Git', 'GitHub Actions', 'Terraform', 'Docker', 'Bash', 'Linux', 'AWS', 'Python'];

/** Project slug -> name. A project hub is built at /projects/<slug>/ once it has a published post. */
export const PROJECTS = {
  incivra: 'INCIVRA',
  nimbus: 'Nimbus Store',
};

/** Cheat-sheet slug -> tool name. */
export const CHEATSHEETS = {
  git: 'Git',
  'github-actions': 'GitHub Actions',
  terraform: 'Terraform',
  docker: 'Docker',
  bash: 'Bash',
};

export const isSeries = (s) => SERIES.includes(s) || TRICK_TOOLS.some((t) => s === `Trick · ${t}`);
export const slugify = (s) => String(s).toLowerCase().replace(/&/g, ' ').replace(/·/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
