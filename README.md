# SplitFlow_Techfest-2026

**SplitFlow** is a client-side, zero-dependency bill splitter and shared expense tracker built with vanilla HTML, CSS, and JavaScript. It lets you split bills equally, by percentage, by custom amount, or item-by-item, track shared group spending over time, and export formatted summaries to PDF.

## Key Features

- **4 Split Modes**
  - **Equal Split** — Divides the total evenly with cent-accurate remainder distribution.
  - **Custom Percentage** — Assigns percentage shares per person with live allocation tracking (`% / 100%`) and rounding adjustment so shares match the total exactly.
  - **Custom Amount** — Lets you enter exact amounts per participant and shows any remaining unallocated balance.
  - **Itemized Receipt** — Add receipt line items, assign each item to specific people, and automatically allocate tips/gratuity proportionally across participants.
- **Cent-Precision Audit & Direct Settlement** — Displays an exact-match verification bar confirming individual shares sum to the total bill, and generates a direct transfer plan showing who owes the marked payer.
- **Input Validation** — Prevents invalid calculations by hiding results and showing a clear prompt when the bill amount or participant count is empty, zero, or negative.
- **Multi-Currency Support** — Supports 12 currencies (`USD`, `EUR`, `GBP`, `INR`, `JPY`, `CAD`, `AUD`, `CHF`, `CNY`, `SGD`, `AED`, `BRL`), updating input symbols and decimal formatting automatically (`0` decimals for `JPY`, `2` decimals for the others).
- **Expense Ledger & Dashboard** — Tracks cumulative shared spend, total bills split, average bill size, and active group total, with real-time search (by occasion, location, description, or payer) and group filtering.
- **Group Management** — Create recurring expense groups (e.g., trips, roommates), switch the active group from the header, and load group members directly into the calculator.
- **PDF Export & Clipboard Summary** — Includes a dedicated print stylesheet (`@media print`) with a dynamically generated report header for saving bills or records as PDF, plus one-click copy of a formatted text summary to the clipboard.
- **Persistent Local Storage** — Automatically saves themes, currency, groups, expense history, and the current calculator draft in `localStorage` (`splitflow_v1_store`) with sample data preloaded on first visit.
- **Responsive UI & Themes** — Supports dark mode (default) and light mode via CSS custom properties, desktop/tablet tab navigation, and a mobile bottom navigation bar (`<= 640px`) with touch-friendly controls and bottom-sheet modals.

## Project Structure

| File | Description |
| :--- | :--- |
| `SplitFlow.html` | Application markup covering the 3-zone header, Calculator/Expenses/Groups views, mobile bottom nav, group creation modal, toast container, and print-only report header. |
| `SplitFlow.css` | Vanilla CSS styling with light/dark theme variables, responsive grid layouts, mobile-specific ergonomics (`<= 640px`), and `@media print` rules for PDF export. |
| `SplitFlow.js` | Self-contained vanilla JavaScript application handling state persistence, multi-currency formatting, cent-accurate split math, DOM rendering, event delegation, clipboard export, and print reporting. |

## Getting Started

No build step, package manager, or backend is required.

1. Keep `SplitFlow.html`, `SplitFlow.css`, and `SplitFlow.js` in the same directory.
2. Open `SplitFlow.html` in any modern web browser.
3. All changes are stored locally in your browser's `localStorage`.

## How It Works

1. **Calculator View** — Enter the occasion, location, date, bill amount, and optional tip (`0%`, `10%`, `15%`, `18%`, `20%`, or a custom amount). Add participants or click **Fill from Group**, mark who paid, choose a split method, and review the live share breakdown and settlement plan. Click **Save Bill** to log it to the ledger.
2. **Expenses View** — Review summary metrics, search or filter past bills by group, delete records, or export any single expense as a PDF.
3. **Groups View** — View total shared spend per group, switch the active group, or create new groups with comma-separated member names.
