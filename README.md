# Regression Target Tool

**Change-aware, risk-based regression test selection.**

A proof of concept for a project-agnostic QA workflow that analyses code changes and recommends the most relevant regression tests. The goal is to shorten feedback loops without compromising release confidence.

## The problem

As automation suites grow, running every test after every code change becomes increasingly expensive. Selecting tests manually is time-consuming and can miss indirect dependencies. This project explores a repeatable, explainable approach to regression targeting that keeps QA engineers in control.

## What it does

- Analyses pasted or uploaded Git diffs and identifies changed components.
- Uses direct impact and dependency mappings to identify relevant automated tests.
- Prioritises recommendations by business risk and recent failures.
- Explains why each test was selected and which tests are deferred.
- Highlights manual review requirements and gaps in known coverage.
- Generates suggested execution commands and exports an analysis report.
- Defaults to full regression when a change is unmapped or affects shared infrastructure.

## How to use the POC

### Launch the dashboard (Windows PowerShell)

From the repository root, run:

```powershell
Start-Process .\index.html
```

Alternatively, double-click `index.html` in File Explorer or open it locally in Chrome or Edge. No server, `npm install` or API key is required to launch the selector.

1. Click **Load demo project** or choose a bundled scenario; inspect a genuine Git-generated example patch or paste/upload your own.
2. Expand the test inventory and dependency mapping to inspect the reviewed configuration.
3. Optionally provide recent failed test IDs or apply the explicitly simulated M04 history.
4. Analyse the changes and review the ranked recommendations and supporting evidence.
5. Review coverage gaps and the proposed execution scope before running the tests in the target project.

To obtain a patch from a Git repository:

```sh
git diff HEAD~1 HEAD --no-ext-diff
git diff origin/main...HEAD --no-ext-diff
```

The second example requires a suitable local `origin/main` reference. The tool recommends commands; it does not execute them.

Export the recommendation as JSON or a standalone HTML report. Download a patch for external review.

**Bundled reference project:** [demo/README.md](demo/README.md) explains the pinned Crypto Ticker snapshot, seven real Git-generated illustrative patches, expected selections and optional test execution. No additional clone is needed. Running the actual Electron app/tests needs dependencies installed; the selector itself remains completely offline.

## Scope of the current prototype

The selection methodology is intended to apply to any software project or test framework. The current implementation ships with **one reference integration**: a manually mapped inventory of 13 automated tests from a small [sample application](https://github.com/leonard01/crypto_ticker). It demonstrates changes to data validation, persistence, UI behaviour, dependencies and documentation.

The current mappings and command generation are specific to this reference integration. Arbitrary repositories are not automatically understood; adapting the prototype to another application requires replacing its test inventory, impact rules and execution command logic. Unknown changes trigger the full mapped regression suite rather than being silently excluded.

## Quality assurance

Node.js 22+ is needed only to run the selector's own tests or rebuild the UI.

```sh
npm test
npm run build
```

The automated tests exercise selection logic, dependency impact, risk ranking, diff parsing and safety fallbacks. GitHub Actions runs the tests and verifies the standalone build.

## Roadmap

- Configurable project profiles and test inventories.
- Framework-independent test execution adapters.
- Automated dependency discovery and function-level impact analysis.
- CI and pull-request integration, including real test execution history.
- Coverage-informed selection and feedback from missed regressions.
- Shadow-mode comparison against full regression to measure effectiveness and actual execution savings.

## Principles and limitations

Recommendations are heuristic, not proof of coverage. Risk scores are prioritisation weights rather than probabilities. A reduced test count does not demonstrate measured time savings or equivalent defect detection. Human review and appropriate full-suite release gates remain essential.

This is an early, offline POC for exploring smarter regression prioritisation, not a production-ready regression selection platform.
