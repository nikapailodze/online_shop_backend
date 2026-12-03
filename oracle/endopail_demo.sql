/* =====================================================================
   ENDOPAIL - TRIGGER AND CURSOR DEMONSTRATION SCRIPT
   Run AFTER endopail_oracle.sql. Each numbered step produces output
   to screenshot for the report (Results section).
   In SQL Developer: open View > Dbms Output, then press F5.
   ===================================================================== */

SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 200
SET PAGESIZE 100

PROMPT ===== DEMO 1: Orders with totals calculated by TRG_ORDERITEMS_TOTAL =====
SELECT o."Id" AS order_id,
       u."Name" || ' ' || u."Surname" AS customer,
       o."TotalPrice" AS trigger_total,
       (SELECT SUM(oi."Quantity" * oi."UnitPrice")
          FROM "OrderItems" oi WHERE oi."OrderId" = o."Id") AS sum_of_lines
  FROM "Orders" o
  JOIN "Users" u ON u."Id" = o."UserId"
 ORDER BY o."Id";

PROMPT ===== DEMO 2: Stock reduced by TRG_ORDERITEMS_STOCK =====
SELECT "Name", "Stock", "ReorderLevel",
       CASE WHEN "Stock" <= "ReorderLevel" THEN 'LOW' ELSE 'OK' END AS stock_state
  FROM "Products"
 ORDER BY "Id";

PROMPT ===== DEMO 3: Trigger blocks an order larger than stock (expect ORA-20001) =====
DECLARE
  v_order_id NUMBER;
BEGIN
  INSERT INTO "Orders" ("UserId", "TotalPrice", "CreatedAtUtc")
  VALUES ((SELECT "Id" FROM "Users" WHERE "Email" = 'luka.tsiklauri@example.com'),
          0, TO_CHAR(SYS_EXTRACT_UTC(SYSTIMESTAMP), 'YYYY-MM-DD"T"HH24:MI:SS".000Z"'))
  RETURNING "Id" INTO v_order_id;

  INSERT INTO "OrderItems" ("OrderId", "ProductId", "Quantity", "UnitPrice")
  SELECT v_order_id, "Id", 50, "Price" FROM "Products" WHERE "Name" = 'VANTA Coat';

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('Order rejected by trigger: ' || SQLERRM);
END;
/

PROMPT ===== DEMO 4: Low-stock alerts opened by TRG_PRODUCTS_LOW_STOCK =====
SELECT a."Id", p."Name", a."StockLevel", a."ReorderLevel", a."AlertStatus",
       TO_CHAR(a."CreatedAt", 'YYYY-MM-DD HH24:MI') AS created_at
  FROM "StockAlerts" a
  JOIN "Products" p ON p."Id" = a."ProductId"
 ORDER BY a."Id";

PROMPT ===== DEMO 5: Price change logged by TRG_PRODUCTS_PRICE_HISTORY =====
UPDATE "Products" SET "Price" = 199 WHERE "Name" = 'VANTA Suite';
COMMIT;

SELECT p."Name", h."OldPrice", h."NewPrice", h."ChangedBy",
       TO_CHAR(h."ChangedAt", 'YYYY-MM-DD HH24:MI:SS') AS changed_at
  FROM "PriceHistory" h
  JOIN "Products" p ON p."Id" = h."ProductId"
 ORDER BY h."Id";

PROMPT ===== DEMO 6: Double booking blocked by TRG_CONSULTATIONS_NO_DOUBLE (expect ORA-20003) =====
BEGIN
  INSERT INTO "Consultations" ("UserId", "Name", "Surname", "Email", "PhoneNumber", "Reason", "Date", "Time", "CreatedAtUtc")
  VALUES ((SELECT "Id" FROM "Users" WHERE "Email" = 'luka.tsiklauri@example.com'),
          'Luka', 'Tsiklauri', 'luka.tsiklauri@example.com', '+995 555 33 44 55',
          'Check-up', '2026-12-07', '10:00', '2026-12-02T12:00:00.000Z');
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('Booking rejected by trigger: ' || SQLERRM);
END;
/

PROMPT ===== DEMO 7: Audit trail written by TRG_AUDIT_PRODUCTS / TRG_AUDIT_ORDERS (latest 15) =====
SELECT * FROM (
  SELECT "Id", "TableName", "Action", "RecordId", "Details",
         TO_CHAR("LoggedAt", 'YYYY-MM-DD HH24:MI:SS') AS logged_at
    FROM "AuditLog"
   ORDER BY "Id" DESC
) WHERE ROWNUM <= 15;

PROMPT ===== DEMO 8: CURSOR - SP_GENERATE_SALES_REPORT (explicit OPEN/FETCH/CLOSE) =====
EXEC sp_generate_sales_report;

SELECT "SalesRank", "ProductName", "UnitsSold", "OrderCount", "Revenue"
  FROM "ProductSalesReport"
 ORDER BY "SalesRank";

PROMPT ===== DEMO 9: CURSOR - SP_UPDATE_LOYALTY_TIERS (cursor FOR loop) =====
EXEC sp_update_loyalty_tiers;

SELECT "Name" || ' ' || "Surname" AS customer, "TotalSpent", "LoyaltyTier"
  FROM "Users"
 WHERE "Role" = 'user'
 ORDER BY "TotalSpent" DESC;

PROMPT ===== DEMO 10: CURSOR - SP_RESTOCK_LOW_STOCK (FOR UPDATE / WHERE CURRENT OF) =====
DECLARE
  v_count NUMBER;
BEGIN
  sp_restock_low_stock(p_quantity => 20, p_restocked => v_count);
  DBMS_OUTPUT.PUT_LINE('Procedure returned: ' || v_count || ' product(s) restocked');
END;
/

-- Alerts are now resolved automatically by TRG_PRODUCTS_LOW_STOCK
SELECT p."Name", p."Stock", a."AlertStatus",
       TO_CHAR(a."ResolvedAt", 'YYYY-MM-DD HH24:MI') AS resolved_at
  FROM "StockAlerts" a
  JOIN "Products" p ON p."Id" = a."ProductId"
 ORDER BY a."Id";

PROMPT ===== DEMO 11: Database objects created for the project =====
SELECT object_type, object_name, status
  FROM user_objects
 WHERE object_type IN ('TRIGGER', 'PROCEDURE')
 ORDER BY object_type, object_name;
