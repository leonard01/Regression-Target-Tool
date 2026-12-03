# Regression Target Tool

**Understand the impact of a code change. Run the right tests. Identify missing coverage.**

Regression Target Tool is a proof of concept for project-agnostic, risk-based regression testing. The objective is to help QA teams and developers make informed decisions about what to test following a code change, providing faster feedback without compromising release confidence.

## Product vision — general regression scan (planned)

Rather than selecting a predefined scenario, the intended workflow is:

1. **Select a Git repository** and the base and target revisions (commits or branches).
2. **Scan the changes** to identify added, modified, deleted and renamed files.
3. **Identify potentially impacted functionality**, including directly changed features and dependent functionality that may also be affected.
4. **Recommend existing tests** based on impact, business criticality, known dependencies and recent failures.
5. **Highlight potential testing gaps** where impacted functionality has no known mapped coverage.
6. **Review and export the regression recommendation**, including reasons for selecting or deferring tests and any remaining risks.

### What the scan should show

| Result | What it tells the QA engineer |
| --- | --- |
| Changed files | What changed between the selected Git revisions. |
| Potentially impacted functionality | Which business features may be affected, directly or indirectly, and why. |
| Recommended tests | Which existing automated or manual tests should be considered, with priority and selection reasons. |
| Potential coverage gaps | Where new or improved tests may be needed. |
| Release risk | Uncertain impact, critical functionality and circumstances that justify broader regression. |

For example, a change to a payment validation component might affect payment submission, error handling and balance updates. The tool should recommend relevant existing tests, highlight any functionality without known coverage and explain why each recommendation was made.

### Project configuration and discovery (planned)

The tool should be configurable for different repositories, languages and testing frameworks. An initial project setup would discover source files and tests, then allow QA engineers to define or approve:

- Business functionality and its relationships to source code.
- Test-to-functionality mappings and known dependencies.
- Business criticality and mandatory regression tests.

These mappings would be saved and reused across scans. Automated dependency analysis, code coverage data and optional AI-assisted suggestions could help establish and improve them over time.

The intention is to automate the straightforward parts of analysis while preserving human oversight for uncertain relationships and release decisions.

## Current POC — available now

The current implementation demonstrates the core regression selection approach using pasted or uploaded Git diffs, a predefined test inventory and reviewed file-to-test mappings.

It identifies changed files, recommends direct and dependent tests, ranks them by business risk and manually supplied recent failures, explains its decisions, highlights known review requirements and exports JSON or HTML reports. Unmapped changes and shared infrastructure changes trigger a full mapped regression recommendation.

The included [reference application](https://github.com/leonard01/crypto_ticker) and its 13 mapped tests are demonstration data, not a restriction on the intended product.

**Not yet implemented:** automatic repository and revision selection, general-purpose project configuration and discovery, automatic dependency discovery, coverage-informed gap detection, live CI history and automated test execution. The current mappings and execution commands are specific to the bundled reference integration.

## Try the demo

From the repository root in Windows PowerShell:

```powershell
Start-Process .\index.html
```

Alternatively, open `index.html` locally in Chrome or Edge. No server, npm installation or API key is required to launch the selector.

1. Click **Load demo project**.
2. Select a bundled Git change under **Demo scenario**, or paste/upload a Git patch.
3. Click **Analyse changes**.
4. Review the changed files, recommended tests, selection reasons and manual review requirements.
5. Optionally apply the simulated failure M04 to demonstrate prioritisation using recent failures.
6. Export an HTML or JSON recommendation report.

Try a watchlist change for targeted selection, then an unmapped component to demonstrate the full regression fallback.

See [demo instructions](demo/README.md) for the pinned reference project, saved Git patches, expected results and optional test execution.

To obtain a Git patch manually from a repository:

```sh
git diff HEAD~1 HEAD --no-ext-diff
git diff origin/main...HEAD --no-ext-diff
```

The second command compares the merge base with HEAD and requires a suitable local origin/main reference. The selector recommends test commands; it does not execute them.

## Safety and confidence

Targeted regression is intended to accelerate developer feedback, not replace appropriate full regression gates.

- Where impact cannot be established confidently, recommend broader testing.
- Preserve business-critical coverage even when code changes appear unrelated (planned configurable mandatory tests).
- Treat missing mappings as potential coverage gaps, not proof that functionality is untested.
- Compare targeted and full regression results to measure missed failures and actual execution savings before relying on selection in production (planned).

Risk scores are heuristic prioritisation weights, not probabilities. Fewer selected tests do not establish equivalent defect detection or measured time savings.

## Development roadmap

| Phase | Focus |
| --- | --- |
| Current POC | Explainable selection from Git patches using reviewed mappings. |
| Next | General repository scan, base/target revision selection, persistent project profiles, impacted functionality and potential coverage gaps. |
| Later | Automated source and dependency discovery, coverage-informed test mapping, optional AI-assisted suggestions. |
| Integration | Pull requests, CI history, framework-independent test execution adapters and validation against full regression. |

## Quality assurance

Node.js 22+ is needed only to run the selector's own tests or rebuild its standalone UI.

```sh
npm test
npm run build
```

GitHub Actions runs the automated selector tests and verifies the standalone build.

This is an early proof of concept, not a production-ready regression selection platform.
