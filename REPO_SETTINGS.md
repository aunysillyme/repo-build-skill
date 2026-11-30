# Repository settings

The security, Actions, branch protection and metadata settings below were verified via `gh api` on 2026-11-28.
The npm row reflects the published `0.1.5` release from GitHub Actions with OIDC provenance.

## Metadata

Description: Skill pack that teaches your AI to build, release and launch a GitHub repo: stack pick, README, AGENTS.md, llms.txt, repo SEO and AEO, trusted publishing.

Homepage: https://repo-build-skill.aunysillyme.dev/

Repository: https://github.com/aunysillyme/repo-build-skill

Topics: aeo, agent-skills, agents-md, ai-agents, claude-code, claude-skills, cli, codex, cursor, developer-tools, github-actions, github-seo, llms-txt, npm, provenance, readme, release-automation, seo, skill-pack, trusted-publishing

Source of truth: [.repo-build/facts.json](.repo-build/facts.json) and [package.json](package.json).
Use GitHub's default repository link preview.

## Repository settings read-back

| Setting | Target | Read-back |
|---|---|---|
| Visibility | Public, after owner authorization and privacy checks | `public` |
| Private vulnerability reporting | Enabled | `{"enabled": true}` |
| Secret scanning | Enabled | `enabled` |
| Secret scanning push protection | Enabled | `enabled` |
| Dependabot alerts and security updates | Enabled | alerts enabled, security updates `enabled` |
| CodeQL default setup | Enabled for the supported language | `configured` (`actions`, `javascript-typescript`) |
| Actions pinning | Require full commit SHAs | `sha_pinning_required: true` |
| Actions pull request approvals | Disabled | `can_approve_pull_request_reviews: false` |
| Default workflow token permissions | Read-only | `default_workflow_permissions: "read"` |
| Release tag ruleset | Protect release tags | active on `refs/tags/v*`; tag updates and deletions blocked |
| Main branch protection | Force pushes and branch deletion disabled | force pushes `false`, deletions `false` |
| Required check | Repository checks | `["Repository checks"]` |
| Administrator enforcement | Disabled for maintainer-reviewed automation PRs | `false` |
| Sponsorships | Enabled with account-default funding links | `hasSponsorshipsEnabled: true` |
| Description, homepage and topics | Match package.json and facts.json | description equal, homepage `https://repo-build-skill.aunysillyme.dev/`, 20 topics |
| npm listing | Version, description, README, bin, funding and homepage match the tag | `0.1.5` equals tag `v0.1.5` with SLSA provenance and publish attestations; `homepage` updated for next release |

The [Scaffold settings instructions](skills/repo-build-skill/references/stages/03-scaffold.md#settings-at-the-public-flip) provide the exact API commands.
Run `npx repo-build-skill check . --online` after setting the public values.
Community files and workflow settings are declared in the repository and checked by the suite.
