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

/** Project slug -> name. A project hub is built at /projects/<slug>/ once it has an intro (content/projects/<slug>.md) or a published post. */
export const PROJECTS = {
  incivra: 'INCIVRA',
  nimbus: 'Nimbus Store',
  pipeline: 'Secure image pipeline',
  network: 'Enterprise network',
  healthcare: 'Smart healthcare platform',
};

/** Header facts and cover for each project page. Diagrams live in content/projects/cases/<slug>.html. */
const GH = 'https://github.com/karimrabiee/';
export const PROJECT_META = {
  incivra: { when: 'Dec 2026, in progress', type: 'Independent project', repo: GH + 'incivra-cloud-incident-intelligence', alt: 'INCIVRA dashboard during its first run on AWS: one of five monitors is down' },
  nimbus: { when: 'Jul to Oct 2026', type: 'Independent project', repo: GH + 'AWS-Secure-Scalable-Web-Application-Architecture', alt: 'Nimbus Store home page served from the Terraform dev environment on AWS' },
  pipeline: { when: 'Jul 2026', type: 'Independent project', repo: GH + 'global-secure-image-processing-pipeline', alt: 'Image pipeline flow: client, API Gateway, S3, SQS, Lambda, DynamoDB and CloudFront' },
  network: { when: 'Jan 2026', type: 'Cisco Packet Tracer lab', repo: GH + 'Secure-Enterprise-Network-CCNA', alt: 'Network layout: ISP, HQ, cloud and branch routers with the HQ VLANs' },
  healthcare: { when: 'Sep 2024 to May 2025', type: 'Team graduation project', repo: GH + 'smart-healthcare-ai-platform', alt: 'Healthcare platform flow: patients and doctors, web application, image classification and records' },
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
