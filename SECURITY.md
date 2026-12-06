# Security Policy

This repository hosts the **Multi-Agent Harness Engineering Handbook**, a static
documentation site published with GitHub Pages at
<https://5throck.github.io/multi-agent-harness-handbook/>.

The site is client-side only. It has no backend service, no user accounts, and no
data collection. The security surface is the published pages, the build and
validation tooling in `scripts/`, and the GitHub Actions workflows.

## Supported Versions

The handbook is continuously deployed from `main`. There are no versioned
releases.

| Version | Supported |
|---------|-----------|
| `main` (live site) | :white_check_mark: |
| Older commits and forks | :x: |

## Reporting a Vulnerability

**Do not open a public issue for a security problem.** Report it privately:

- **GitHub Security Advisory (preferred)**:
  [Report a vulnerability](https://github.com/5throck/multi-agent-harness-handbook/security/advisories/new)
  — this opens a private draft advisory visible only to maintainers.
- **Fallback**: contact [@5throck](https://github.com/5throck) privately on GitHub.

Please write reports in English when possible.

### What to include

- A description of the issue and its potential impact
- The affected page URL, file path, or commit
- Reproduction steps or a minimal proof of concept
- Any suggested fix or mitigation

### Response timeline

| Stage | Target |
|-------|--------|
| Acknowledgement | within 48 hours |
| Initial assessment | within 7 days |
| Fix or mitigation | within 30 days for critical issues |

A fix for this documentation site ships as a commit to `main` and is published by
the automatic GitHub Pages deployment.

## Scope

In scope:

- Cross-site scripting, HTML or script injection, or unsafe rendering in handbook pages (`docs/**`)
- Unsafe link handling in generated pages, such as `target="_blank"` without `rel="noopener"`
- Supply-chain risk in `scripts/**`, `package.json`, `bun.lock`, or the pinned GitHub Actions
- Exposed secrets or credentials in the repository or its history
- Malicious or misleading content injected into the handbook
- Path traversal or unintended file access in the build and deploy tooling

Out of scope:

- Content errors, typos, translation issues, or broken links that carry no security risk — open a normal issue or pull request
- Vulnerabilities in third-party products described by the handbook — report them to the upstream project
- Attacks that require a compromised maintainer account or compromised GitHub infrastructure
- Denial of service against GitHub Pages itself
- Social engineering of maintainers or contributors

## Disclosure Policy

- Please allow a reasonable window to fix the issue before public disclosure.
- We follow coordinated disclosure and will publish a GitHub Security Advisory once a fix is available.
- We credit reporters in the advisory unless anonymity is requested.

## Safe Harbor

Good-faith security research is welcome. We will not pursue legal action for
research that stays within this policy, avoids privacy violations, data
destruction, and service disruption, and uses only the minimum access needed to
demonstrate an issue.

## Repository Security Practices

- Secret scanning and push protection are enabled on this repository.
- Dependabot security updates are enabled.
- GitHub Actions are pinned to full commit SHAs and run with least-privilege `permissions`.
- `.gitleaks.toml` adds rules for API keys commonly referenced in educational content.
