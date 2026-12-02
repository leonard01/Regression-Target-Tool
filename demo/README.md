# Offline reference demo

Open ../index.html in Chrome or Edge. The default watchlist scenario is ready without npm, GitHub access, an AI key or a server. Load demo project resets the built-in data; select a scenario, inspect the patch and review the test inventory and dependency rules. Download the patch, export JSON or a standalone HTML recommendation report. Simulated failure M04 is illustrative, not a CI record.

## Provenance
The source is a snapshot of https://github.com/leonard01/crypto_ticker at commit 5986ba2e6908e03c821a77cb7e3b54ade0be9fde. See source.json. The seven patches use Git-generated hunks from a separate controlled demonstration commit eb2669a8dc11c18dc16bd83a4ecc516c5c60d1d7; paths are normalized to the target root. They are hypothetical changes, not claims of released fixes. The combined example concatenates market and watchlist patches. The pinned snapshot remains unchanged. The snapshot excludes upstream CI workflow, dependencies, lockfile (not present at source commit), and generated evidence.

## Scenarios
- 01-watchlist.patch: 5 of 13 mapped tests
- 02-market-validation.patch: 10 of 13 mapped tests
- 03-polling.patch: 7 of 13 mapped tests
- 04-dependencies.patch: 13 of 13 mapped tests
- 05-unmapped-component.patch: 13 of 13 mapped tests
- 06-documentation.patch: 0 of 13 mapped tests
- 07-multiple-components.patch: 13 of 13 mapped tests

Watchlist selects 5; add simulated M04 and it selects 6. Unknown changes and dependency changes fall back to all 13. Documentation only requires manual review. Combined market and watchlist affects all 13. Risk scores are weights, not probabilities.

## Optional actual test execution
Run the recommended commands inside demo/crypto-ticker, not the selector root. The bundled app needs Node 22+ and npm install (network needed for initial dependencies, including Electron). From the selector root:

```powershell
cd demo/crypto-ticker
npm install
npm run demo
npm run test:unit
npm run test:e2e
npx playwright show-report
```
The application demo uses fixed offline quotes. The optional tests are not automatically executed by the selector. For actual changed-code validation, apply a patch to a disposable copy, install applicable dependencies and verify test discovery. Some hypothetical changes may cause legitimate failures. Do not patch your normal working copy or infer release readiness from a recommendation.

Run npm test and npm run build at the selector root to verify the patch applicability, inventory and selection logic. The standalone browser demo needs no setup. Full regression remains the release gate.
