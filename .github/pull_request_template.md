## What this changes

<!-- One or two lines. For a post: its title and URL (/blog/<slug>/). -->

## Checklist before merge (merge = publish)

### Truth

- [ ] Every claim is something I did, ran, decided, or can explain in an interview.
- [ ] Nothing says "deployed", "in production" or gives numbers that the repo, docs or screenshots do not show.
- [ ] `date_happened` is when the work really happened; the post does not present old work as "today".
- [ ] The Evidence box says what was tested and what was not.
- [ ] Links to the commit or PR that proves the work are in `refs` (if the repo is public).

### Sensitive data (reviewed by hand, not only by CI)

- [ ] No AWS account IDs, ARNs, access keys, IP addresses, internal hostnames or `*.amazonaws.com` endpoints.
- [ ] No client names, client domains, private e-mails or phone numbers (freelance work is anonymised).
- [ ] Screenshots and code blocks were checked too (terminal prompts, URLs, tokens in headers).

### Build

- [ ] `npm run verify` passes locally, and the page looks right in `npm run dev`.
- [ ] `draft: false` is set only on the posts this PR is meant to publish.
- [ ] CI is green: build, markdownlint, sensitive-data check, gitleaks.
