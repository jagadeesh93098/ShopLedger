# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS, inventory, Khata ledger, and invoicing app. `server.js` configures Express; `routes/` contains HTTP handlers; `lib/` holds business logic and JSON persistence; `config.js` contains shop, tax, coupon, and inventory settings. `public/` contains the browser UI (`index.html`, `js/`, `css/`), and `data/db.json` is the application data store. `docs/` contains project documentation. There is no test directory in the current repository.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and starts the local Express server (port 3000 unless `PORT` is set).
- `npm test` currently exits with “no test specified”; it does not run a test suite.
- There is no build, lint, or formatting script configured. Do not assume a build step is needed for browser assets.

Install dependencies with `npm install` when setting up a development environment; the app depends on Express and body-parser.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require` and `module.exports`) and use two spaces for indentation. Route files are named for their resource, such as `routes/orders.js`; library files use short lowercase names, such as `lib/pricing.js`. Export business operations from `lib/` and keep request parsing and HTTP responses in `routes/`. Use descriptive camelCase function and variable names. Match nearby code style; no formatter or linter is configured.

## Testing Guidelines

No test framework, test files, or coverage requirement is present. For changes, add focused automated tests if introducing test infrastructure is in scope; otherwise document manual verification steps, such as exercising order creation, coupon pricing, Khata billing, cancellation, and invoice rendering in a local environment. Do not treat the current `npm test` placeholder as a passing test suite.

## Commit & Pull Request Guidelines

Recent history uses short, lowercase, descriptive commit subjects (for example, `invoice page for accountant` and `support hsn gst slabs and coupon maxDiscount caps`), not a strict Conventional Commits format. Keep changes focused and summarize their purpose in the subject. Pull requests should explain behavior changes, list verification performed, link related work when available, and include screenshots for visible UI changes.

## Security & Data Handling

`data/db.json` contains application records and is modified at runtime; avoid committing real customer or business data. Keep secrets out of source control, especially configuration values in `config.js`. Review changes to admin routes and file-backed persistence carefully.
