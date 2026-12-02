# Regression Target Tool — v0.1 POC

An offline, explainable regression impact selector for [Crypto Ticker](https://github.com/leonard01/crypto_ticker). It analyses a Git patch, maps changed files to impacted tests, ranks them by risk and user-supplied recent failures, and recommends commands for targeted regression.

## Quick demo

Open `index.html` in Chrome or Edge (no server, API key or dependencies). Try a watchlist change (5 of 13 tests), market validation (10), UI polling (7), infrastructure (13), unknown component (13), or documentation (0). Paste or upload a real diff; optionally enter recent failed test IDs such as M04. Review the evidence, deferred tests and manual coverage gaps; export a JSON report.

Get a real patch in the ticker repository with `git diff HEAD~1 HEAD --no-ext-diff` or `git diff origin/main...HEAD --no-ext-diff`. Generated commands are recommendations, not executed by this tool. Confirm test discovery and scope before running them in Crypto Ticker.

## Test and build

Node.js 22+: `npm test` runs deterministic selector tests. `npm run build` regenerates the standalone UI. The baseline is 13 ticker test cases; full regression remains the pre-release gate.

## Limitations

Static, manually reviewed mappings, not a dynamic dependency graph or proof of coverage. Unknown paths and shared infrastructure trigger full regression. Recent failures are manually entered, not actual CI history. Scores are heuristic rankings, not probabilities. Test-count reduction is not measured time saved. No live PR ingestion or automated execution. Review coverage gaps and validate generated filters against the current target suite. Future work: function-level impact, transitive dependencies, CI history, and shadow-mode comparison with full regression to measure missed failures and execution savings.
