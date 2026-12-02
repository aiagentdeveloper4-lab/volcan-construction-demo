# Verification report

Verified: 1 December 2026 at 6:26 pm (Asia/Karachi).

Next.js production build and TypeScript check passed. Eight unit tests and sixteen local PostgreSQL/HTTP integration checks passed. The live deployment uses its own Neon database in Singapore and its own Vercel project. No existing restaurant or other project database was reused.

## Production checks (11 passed)

- production login page responds
- signed-out staff dashboard redirects to sign-in
- signed-out exports and mutations denied
- staff sign-in uses Secure, HttpOnly, SameSite session cookie
- authenticated dashboard loads both seeded Neon sites
- temporary demo works without cookies or Vercel authentication
- deployed revoked demo link immediately returns 404
- deployed expired link returns 404
- final client link is site-scoped, view-only and contains no staff/supplier information
- deployed JS and CSS assets respond successfully
- production logout revokes staff session

The final client link was fetched without cookies, without a Vercel authorization header, and without following redirects: HTTP 200. Linked JavaScript and CSS assets returned HTTP 200. Revoked and expired links returned HTTP 404.

## Local integration coverage

Concurrent stock usage; concurrent payment overpayment and rollback; linked receipt cost deduplication; database negative-stock constraint; explicit client projection; signed-out denial; supervisor site and permission restrictions; Origin enforcement; client privacy; expiry/revocation; CSV duplicates and XLSX parsing; atomic import rollback; successful import in integer paisa; site-filtered export; attendance upsert; logout revocation.

## Verification limit

Visual browser QA could not be completed. The browser access host was unavailable; native Computer Use then stopped because it could not confidently determine the browser URL. No visual rendering or click-through success is claimed.

## Handoff

Staff credentials and the verified client link are in the ignored local file .runtime/STAFF-ACCESS.txt. The link expires 4 December 2026 at 6:26 pm (Asia/Karachi) and can be revoked immediately by Admin or Owner under Client links. The full deployment test evidence is in .runtime/deployed-verification.json.
