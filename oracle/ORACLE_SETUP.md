# Running Endopail on Oracle (group project setup)

## 0. One-command test (recommended)

```bash
bash ~/Desktop/OnlineShopBackend/oracle/run_tests.sh
```

Starts Oracle in Docker, runs both SQL scripts, starts the backend on Oracle and runs
35 API checks (`oracle/api_smoke_test.mjs`). Results go to `oracle/test_output/`.
Re-run `endopail_oracle.sql` afterwards to reset the sample data (the test changes some rows).

## 1. Start Oracle (Docker, works on Apple Silicon)

Install Docker Desktop if you don't have it, then run:

```bash
docker run -d --name endopail-oracle -p 1521:1521 \
  -e ORACLE_PASSWORD=Endopail2026 \
  -e APP_USER=endopail -e APP_USER_PASSWORD=Endopail2026 \
  gvenzl/oracle-free:23-slim-faststart
```

Wait about a minute until `docker logs endopail-oracle` shows `DATABASE IS READY TO USE!`.

## 2. Create the schema, triggers, procedures and sample data

From the `OnlineShopBackend` folder:

```bash
docker exec -i endopail-oracle sqlplus -s endopail/Endopail2026@FREEPDB1 < oracle/endopail_oracle.sql
```

Or in SQL Developer / the VS Code "SQL Developer" extension: connect with
user `endopail`, password `Endopail2026`, host `localhost`, port `1521`,
service name `FREEPDB1`. Open `oracle/endopail_oracle.sql` and press F5 (Run Script).

## 3. Trigger and cursor demo (screenshots for the report)

Open `oracle/endopail_demo.sql` in SQL Developer, turn on View → Dbms Output, and press F5.
Each `DEMO n` block is one screenshot.

Terminal alternative:

```bash
docker exec -i endopail-oracle sqlplus -s endopail/Endopail2026@FREEPDB1 < oracle/endopail_demo.sql
```

Re-running `endopail_oracle.sql` resets everything to the starting data.

## 4. Run the website on Oracle

```bash
cd OnlineShopBackend
npm install            # adds the oracledb driver
npm run start:oracle   # uses .env.local + .env.oracle (DB_CLIENT=oracle)
```

`npm run start:local` still runs the original SQLite database.

Start the frontend as usual (`npm run dev` in `online-shop-frontend`), then log in at `/login`:

- Admin: `nikapaila01@gmail.com` / `Endopail2026!`
- Customers: `mariam.beridze@example.com` (and the others in the seed data) / `Customer123!`

## 5. Where to see the new features in the website

Admin dashboard → **Database Reports** card:

| Website feature | Database object |
|---|---|
| Run cursor reports → Sales report tab | `SP_GENERATE_SALES_REPORT` (explicit cursor) |
| Run cursor reports → Customer loyalty tab | `SP_UPDATE_LOYALTY_TIERS` (cursor FOR loop) |
| Restock button → Inventory & alerts tab | `SP_RESTOCK_LOW_STOCK` (FOR UPDATE / WHERE CURRENT OF) |
| Stock drops after each checkout | `TRG_ORDERITEMS_STOCK` |
| Order total | `TRG_ORDERITEMS_TOTAL` |
| Low-stock alerts open and resolve | `TRG_PRODUCTS_LOW_STOCK` |
| Edit a product price → Price history tab | `TRG_PRODUCTS_PRICE_HISTORY` |
| Audit log tab | `TRG_AUDIT_PRODUCTS`, `TRG_AUDIT_ORDERS` |
| Book an already-taken consultation slot → error message | `TRG_CONSULTATIONS_NO_DOUBLE` |
| Buy more than is in stock → "Not enough stock…" error | `TRG_ORDERITEMS_STOCK` |

Example: the seed data already books **2026-12-07 at 10:00**, so booking that slot on the
Consultation page shows the trigger's error.
