/*
 * Reports service - the website side of the Oracle triggers and cursors.
 *
 * Oracle mode:
 *   - refreshReports() calls the cursor procedures SP_GENERATE_SALES_REPORT
 *     and SP_UPDATE_LOYALTY_TIERS and returns their DBMS_OUTPUT lines.
 *   - restockLowStock() calls SP_RESTOCK_LOW_STOCK (FOR UPDATE cursor).
 *   - getSummary() reads the tables those procedures and the triggers fill:
 *     ProductSalesReport, Users.LoyaltyTier, StockAlerts, PriceHistory, AuditLog.
 * SQLite mode (original database): the sales and loyalty figures are
 *   calculated with plain SQL so the page still works; trigger tables are empty.
 */
const { BadRequestException, Injectable } = require('@nestjs/common');
const database = require('../../shared/database');

const { all, isOracle } = database;

// Same tier thresholds as SP_UPDATE_LOYALTY_TIERS
function tierFor(spent) {
  if (spent >= 1000) return 'Gold';
  if (spent >= 400) return 'Silver';
  if (spent > 0) return 'Bronze';
  return 'New';
}

const toNumber = (value) => (value == null ? 0 : Number(value));
const toIso = (value) =>
  value instanceof Date ? value.toISOString() : value ?? null;

class ReportsService {
  /** Name and version of the database engine, shown as a badge in the UI. */
  async getEngine() {
    if (!isOracle) {
      return { name: 'SQLite', version: 'SQLite 3 (original store)' };
    }

    try {
      const row = await database.get('SELECT BANNER_FULL AS banner FROM V$VERSION');
      return { name: 'Oracle', version: String(row?.banner || 'Oracle Database').split('\n')[0] };
    } catch {
      // V$VERSION needs a privilege some users do not have
      return { name: 'Oracle', version: 'Oracle Database' };
    }
  }

  /** Everything the "Database Reports" admin tab displays. */
  async getSummary() {
    return isOracle ? this.getOracleSummary() : this.getSqliteSummary();
  }

  async getOracleSummary() {
    const [engine, sales, loyalty, inventory, alerts, priceHistory, audit] =
      await Promise.all([
        this.getEngine(),
        all(`
          SELECT "SalesRank" AS salesRank, "ProductId" AS productId,
                 "ProductName" AS productName, "UnitsSold" AS unitsSold,
                 "OrderCount" AS orderCount, "Revenue" AS revenue,
                 "GeneratedAt" AS generatedAt
            FROM "ProductSalesReport"
           ORDER BY "SalesRank"
        `),
        all(`
          SELECT "Id" AS userId, "Name" AS name, "Surname" AS surname,
                 "Email" AS email, "TotalSpent" AS totalSpent,
                 "LoyaltyTier" AS loyaltyTier
            FROM "Users"
           WHERE "Role" = 'user'
           ORDER BY "TotalSpent" DESC, "Name"
        `),
        all(`
          SELECT "Id" AS productId, "Name" AS productName, "Price" AS price,
                 "Stock" AS stock, "ReorderLevel" AS reorderLevel
            FROM "Products"
           ORDER BY "Id"
        `),
        all(`
          SELECT a."Id" AS alertId, p."Name" AS productName,
                 a."StockLevel" AS stockLevel, a."ReorderLevel" AS reorderLevel,
                 a."AlertStatus" AS alertStatus, a."CreatedAt" AS createdAt,
                 a."ResolvedAt" AS resolvedAt
            FROM "StockAlerts" a
            JOIN "Products" p ON p."Id" = a."ProductId"
           ORDER BY CASE a."AlertStatus" WHEN 'Open' THEN 0 ELSE 1 END, a."Id" DESC
        `),
        all(`
          SELECT h."Id" AS historyId, p."Name" AS productName,
                 h."OldPrice" AS oldPrice, h."NewPrice" AS newPrice,
                 h."ChangedAt" AS changedAt, h."ChangedBy" AS changedBy
            FROM "PriceHistory" h
            JOIN "Products" p ON p."Id" = h."ProductId"
           ORDER BY h."Id" DESC
        `),
        all(`
          SELECT "Id" AS auditId, "TableName" AS tableName, "Action" AS action,
                 "RecordId" AS recordId, "Details" AS details, "LoggedAt" AS loggedAt
            FROM "AuditLog"
           ORDER BY "Id" DESC
           FETCH FIRST 20 ROWS ONLY
        `),
      ]);

    return {
      engine,
      salesReport: sales.map((row) => ({
        salesRank: toNumber(row.salesRank),
        productId: row.productId,
        productName: row.productName,
        unitsSold: toNumber(row.unitsSold),
        orderCount: toNumber(row.orderCount),
        revenue: toNumber(row.revenue),
      })),
      salesGeneratedAt: toIso(sales[0]?.generatedAt),
      loyalty: loyalty.map((row) => ({
        userId: row.userId,
        customerName: `${row.name} ${row.surname || ''}`.trim(),
        email: row.email,
        totalSpent: toNumber(row.totalSpent),
        loyaltyTier: row.loyaltyTier,
      })),
      inventory: inventory.map((row) => ({
        productId: row.productId,
        productName: row.productName,
        price: toNumber(row.price),
        stock: toNumber(row.stock),
        reorderLevel: toNumber(row.reorderLevel),
      })),
      stockAlerts: alerts.map((row) => ({
        alertId: row.alertId,
        productName: row.productName,
        stockLevel: toNumber(row.stockLevel),
        reorderLevel: toNumber(row.reorderLevel),
        alertStatus: row.alertStatus,
        createdAt: toIso(row.createdAt),
        resolvedAt: toIso(row.resolvedAt),
      })),
      priceHistory: priceHistory.map((row) => ({
        historyId: row.historyId,
        productName: row.productName,
        oldPrice: toNumber(row.oldPrice),
        newPrice: toNumber(row.newPrice),
        changedAt: toIso(row.changedAt),
        changedBy: row.changedBy,
      })),
      auditLog: audit.map((row) => ({
        auditId: row.auditId,
        tableName: row.tableName,
        action: row.action,
        recordId: row.recordId,
        details: row.details,
        loggedAt: toIso(row.loggedAt),
      })),
    };
  }

  /** Fallback for the original SQLite database (no triggers or cursors). */
  async getSqliteSummary() {
    const [engine, sales, loyalty, products] = await Promise.all([
      this.getEngine(),
      all(`
        SELECT p."Id" AS productId, p."Name" AS productName,
               COALESCE(SUM(oi."Quantity"), 0) AS unitsSold,
               COUNT(DISTINCT oi."OrderId") AS orderCount,
               COALESCE(SUM(oi."Quantity" * CAST(oi."UnitPrice" AS REAL)), 0) AS revenue
          FROM "Products" p
          LEFT JOIN "OrderItems" oi ON oi."ProductId" = p."Id"
         GROUP BY p."Id", p."Name"
         ORDER BY revenue DESC, p."Name"
      `),
      all(`
        SELECT u."Id" AS userId, u."Name" AS name, u."Surname" AS surname,
               u."Email" AS email,
               COALESCE(SUM(CAST(o."TotalPrice" AS REAL)), 0) AS totalSpent
          FROM "Users" u
          LEFT JOIN "Orders" o ON o."UserId" = u."Id"
         WHERE u."Role" = 'user'
         GROUP BY u."Id", u."Name", u."Surname", u."Email"
         ORDER BY totalSpent DESC
      `),
      all('SELECT "Id", "Name", "Price" FROM "Products" ORDER BY "Id"'),
    ]);

    return {
      engine,
      salesReport: sales.map((row, index) => ({
        salesRank: index + 1,
        productId: row.productId,
        productName: row.productName,
        unitsSold: toNumber(row.unitsSold),
        orderCount: toNumber(row.orderCount),
        revenue: toNumber(row.revenue),
      })),
      salesGeneratedAt: new Date().toISOString(),
      loyalty: loyalty.map((row) => ({
        userId: row.userId,
        customerName: `${row.name} ${row.surname || ''}`.trim(),
        email: row.email,
        totalSpent: toNumber(row.totalSpent),
        loyaltyTier: tierFor(toNumber(row.totalSpent)),
      })),
      inventory: products.map((row) => ({
        productId: row.Id,
        productName: row.Name,
        price: toNumber(row.Price),
        stock: null,
        reorderLevel: null,
      })),
      stockAlerts: [],
      priceHistory: [],
      auditLog: [],
    };
  }

  /** Run both cursor report procedures and return their printed output. */
  async refreshReports() {
    if (!isOracle) {
      return {
        output: ['SQLite mode: reports calculated in SQL. Set DB_CLIENT=oracle to run the PL/SQL cursor procedures.'],
        summary: await this.getSummary(),
      };
    }

    const sales = await database.callProcedure('BEGIN sp_generate_sales_report; END;');
    const loyalty = await database.callProcedure('BEGIN sp_update_loyalty_tiers; END;');

    return {
      output: [
        '> EXEC sp_generate_sales_report;',
        ...sales.output,
        '',
        '> EXEC sp_update_loyalty_tiers;',
        ...loyalty.output,
      ],
      summary: await this.getSummary(),
    };
  }

  /** Restock every low product through the FOR UPDATE cursor procedure. */
  async restockLowStock(body) {
    if (!isOracle) {
      throw new BadRequestException({
        message: 'Restocking needs the Oracle database (DB_CLIENT=oracle).',
      });
    }

    const quantity = Number(body?.quantity ?? 25);
    if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000) {
      throw new BadRequestException({
        message: 'Quantity must be a whole number between 1 and 1000.',
      });
    }

    const { oracledb } = database;
    const result = await database.callProcedure(
      'BEGIN sp_restock_low_stock(:quantity, :restocked); END;',
      {
        quantity,
        restocked: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );

    return {
      restocked: toNumber(result.outBinds.restocked),
      output: [`> EXEC sp_restock_low_stock(${quantity});`, ...result.output],
      summary: await this.getSummary(),
    };
  }
}

Injectable()(ReportsService);

module.exports = { ReportsService };
