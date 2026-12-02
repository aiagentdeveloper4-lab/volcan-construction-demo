# Volcan Construction Cloud

An isolated Next.js 16 / TypeScript / Tailwind / Prisma 6 application for a fictional Pakistani construction company. Deploy to Vercel with a **dedicated Neon PostgreSQL database**. The restaurant POS in the parent directory is untouched.

## Start

1. Run `npm install` in this directory.
2. Copy `.env.example` to `.env`. Set the dedicated Neon `DATABASE_URL`, `APP_ORIGIN`, and three different passwords of at least 12 characters.
3. Run `npm run db:push`, `npm run db:seed`, and `npm run build`.
4. Run `npm start`, then open `http://localhost:3300`.

For isolated development testing only, `node scripts/local-postgres.mjs` starts the bundled workspace PostgreSQL at port 15440 and generates random passwords in ignored `.env`. This is not a cloud database.

## Roles

| Role | Account | Permissions |
| --- | --- | --- |
| Admin | admin@volcan.demo | All management features |
| Owner | owner@volcan.demo | Read all sites, reports/export, payments, create/revoke client links |
| Supervisor | supervisor@volcan.demo | Assigned Gulberg site only; stock, purchases, import, workers, attendance, reports/export |
| Client Demo | Secret URL | One site's summary only; no staff login, staff records, supplier identities, or mutations |

Passwords are configured through environment variables, salted with scrypt, and never included in source. Seed does not reset existing passwords. Sessions are random 256-bit tokens stored as SHA-256 hashes in PostgreSQL, expire after eight hours, and use HttpOnly/SameSite cookies (Secure in production). Mutation routes check Origin and recheck permissions on the server. Share links use separately hashed random tokens, expire within seven days, and are checked against the database on every page request. Revocation is immediate. Token hashes are not passed to the staff browser.

## Accounting and stock

All money is stored as integer paisa. Purchases add committed cost. Payments settle bills and do not increase costs. Receipts and usage change stock only; a receipt optionally references a supplier bill from the same site. Create the bill once in Purchases and select it when recording the receipt. Neither the receipt nor payment creates another expense.

Stock changes and payments use serializable Prisma transactions with conflict retries. Database check constraints added by the seed reject negative stock, negative/overpaid bills, and nonpositive payments. Payment and movement references are globally unique, preventing repeated submissions from double posting. Supplier balances are amount minus paid. Labour cost is accrued from attendance with the daily rate saved on each entry. Marking a worker's day again updates that entry rather than doubling it. Labour accrued is reported separately from supplier balances; there is no labour payroll disbursement module.

## Imports and exports

Purchases supports CSV and XLSX imports up to 2 MB / 500 rows. Exact headers: `reference,supplier,category,amountPKR,date`. Categories: Materials, Equipment, Transport, Other. Dates: YYYY-MM-DD in Asia/Karachi. Import preview flags invalid rows and duplicate references. Confirmation validates again on the server and commits all rows atomically. Database uniqueness handles concurrent duplicates. Stock and payments must be entered separately; importing a bill does not invent a receipt or payment.

Reports export CSV with bill costs/balances and attendance wages for the current site filter. Export rechecks site scope and neutralizes spreadsheet formula injection. Client links have no export endpoint.

## Vercel deployment

Create a **new** Vercel project rooted in this directory; do not reuse the parent's restaurant project ID. Configure `DATABASE_URL` to a dedicated Neon database. Configure APP_ORIGIN and the three initial seed passwords securely. Apply schema and seed against Neon before deployment (`prisma db push` and `npm run db:seed`). The build command generates Prisma and builds Next.js. Do not include the local test `.env` in an upload.

Set the production project's deployment protection to allow signed-out visitors to use client links. Staff pages remain protected by application sessions. Verify a freshly created `/demo/<token>` in a signed-out browser, verify no staff details occur in its response, revoke it and verify 404, and repeat with an expired link. Only then share a fresh client URL.

## Checks

`npm test`, `npm run typecheck`, `npm run build`. Database integration and HTTP security checks are documented in the verification report after execution.

## Call opening after sending a verified demo

“Sir, maine jo demo link bheja tha, usmein ek site ka example hai. Aapne dekha wahan cement, kharcha, aur payments ka hisaab kaisa dikh raha hai.”

Suggested next question (the original request ended mid-sentence): “Abhi aap apni sites par cement, mazdoori aur payments ka hisaab kis tarah rakhte hain, aur sab se zyada mushkil kahan hoti hai?”
