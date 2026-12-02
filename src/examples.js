globalThis.Examples={
  "market": "diff --git a/market.js b/market.js\n--- a/market.js\n+++ b/market.js\n@@ -1 +1 @@\n-if (!(price > 0)) throw new Error('Invalid quote');\n+if (!(price > 0) || bySymbol.has(ticker.symbol)) throw new Error('Invalid quote');",
  "watchlist": "diff --git a/watchlist.js b/watchlist.js\n--- a/watchlist.js\n+++ b/watchlist.js\n@@ -1 +1 @@\n-fs.writeFileSync(file, JSON.stringify(selected));\n+fs.writeFileSync(temporary, JSON.stringify(selected)); fs.renameSync(temporary, file);",
  "renderer": "diff --git a/renderer.js b/renderer.js\n--- a/renderer.js\n+++ b/renderer.js\n@@ -1 +1 @@\n-delay = 5000;\n+delay = 15000;",
  "infra": "diff --git a/package.json b/package.json\n--- a/package.json\n+++ b/package.json\n@@ -1 +1 @@\n-\"electron\": \"^37.2.3\"\n+\"electron\": \"^38.0.0\"",
  "unknown": "diff --git a/new-payment-service.js b/new-payment-service.js\nnew file mode 100644\n--- /dev/null\n+++ b/new-payment-service.js\n@@ -0,0 +1 @@\n+export const payment = () => {};",
  "docs": "diff --git a/README.md b/README.md\n--- a/README.md\n+++ b/README.md\n@@ -1 +1 @@\n-# Crypto Ticker\n+# Crypto Ticker — documentation update"
};
