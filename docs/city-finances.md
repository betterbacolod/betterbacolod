# Bacolod City finances and COA audits

Open **City Finances & COA Audits** on `/transparency` to see **reported
financial statements and audit opinions**. The card expands inline like City
Budget and Fuel Price Watch. Its financial figures are separate from the City
Budget and 2027 proposal views. This is a
city-level accounting view, not a transaction ledger or a budget-to-actual
comparison. Barangay aggregates are available in the linked BetterGov explorer;
they are not added to city totals. National agencies are out of scope.

## Refresh

1. Run `bun run scripts/import-bacolod-audits.ts` from the repository root.
2. Format the snapshot with `bunx --no-install biome format --write src/data/transparency/bacolod-audits.json`.
3. Review the diff, spot-check the latest COA pages, then run `bun test scripts/tests` and `bun run build`.

The script checks the published city slug and PSGC, validates the amount units,
compares timeline amounts with the latest reconstructed statement, and retains
report filenames, physical PDF pages, fetch time, and the SHA-256 of the API
response. All imported amounts are already in Philippine pesos; do not multiply
them by the units used in the PDF. There is no runtime request or scheduled refresh.

## Source and interpretation

- [Bacolod profile](https://audits.bettergov.ph/lgu/city-bacolod-negros-occidental) · [API](https://audits.bettergov.ph/api/v1/lgus/city-bacolod-negros-occidental) · [Methodology](https://audits.bettergov.ph/methodology)
- The initial snapshot contains 22 financial statements and 10 opinions. No
  financial figures are included for 2009 or 2010. Missing values are neither
  zero nor evidence that the city was not audited.
- CY2025 headline figures and all eight listed reasons for the qualified opinion
  were spot-checked against [Volume I, PDF page 209](https://audits-assets.bettergov.ph/pdfs/lgu/2025_Volume_I.pdf#page=209)
  and [Volume II, PDF page 246](https://audits-assets.bettergov.ph/pdfs/lgu/2025_Volume_II.pdf#page=246).
  Both files matched the [publisher’s SHA-256 manifest](https://audits-assets.bettergov.ph/manifests/data_sources_manifest.csv).
- CY2004’s unusually low assets and operating revenue are present in the report.
  No cause is inferred. Different accounting standards, reporting scopes, and
  transfer treatment limit comparisons across years.
- An audit qualification is about particular financial-statement matters, not a
  finding of fraud. BetterGov's itemized coverage can be incomplete, and monetary
  amounts mentioned in audit items are not a total of losses or irregular spending.
