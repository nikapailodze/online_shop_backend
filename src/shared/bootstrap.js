const { all, run, get, isOracle } = require('./database');
const { config } = require('./config');

async function columnExists(tableName, columnName) {
  const columns = await all(`PRAGMA table_info("${tableName}")`);
  return columns.some((column) => column.name === columnName);
}

// Core tables originally created by the old EF Core migrations. Creating them
// here means a brand-new (empty) database file works on first deploy.
async function ensureCoreTables() {
  await run(`
    CREATE TABLE IF NOT EXISTS "Users" (
      "Id" INTEGER NOT NULL CONSTRAINT "PK_Users" PRIMARY KEY AUTOINCREMENT,
      "Name" TEXT NOT NULL,
      "Surname" TEXT NOT NULL,
      "Email" TEXT NOT NULL,
      "PasswordHash" TEXT NOT NULL,
      "Role" TEXT NOT NULL DEFAULT 'user'
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "Products" (
      "Id" INTEGER NOT NULL CONSTRAINT "PK_Products" PRIMARY KEY AUTOINCREMENT,
      "Name" TEXT NOT NULL,
      "Description" TEXT NOT NULL,
      "Price" TEXT NOT NULL,
      "ImageUrl" TEXT NOT NULL,
      "SizesCsv" TEXT NOT NULL,
      "ColorsCsv" TEXT NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "CartItems" (
      "Id" INTEGER NOT NULL CONSTRAINT "PK_CartItems" PRIMARY KEY AUTOINCREMENT,
      "UserId" INTEGER NOT NULL,
      "ProductId" INTEGER NOT NULL,
      "Quantity" INTEGER NOT NULL,
      "Color" TEXT NULL,
      "Size" TEXT NULL
    )
  `);

  await run('CREATE INDEX IF NOT EXISTS "IX_CartItems_UserId" ON "CartItems" ("UserId")');
}

async function ensureUsersRoleColumn() {
  const exists = await columnExists('Users', 'Role');
  if (!exists) {
    await run('ALTER TABLE "Users" ADD COLUMN "Role" TEXT NOT NULL DEFAULT \'user\'');
  }

  await run('UPDATE "Users" SET "Role" = COALESCE(NULLIF("Role", \'\'), \'user\')');

  for (const email of config.adminEmails) {
    await run('UPDATE "Users" SET "Role" = \'admin\' WHERE LOWER("Email") = ?', [
      email,
    ]);
  }
}

async function ensureBlogsTable() {
  await run(`
    CREATE TABLE IF NOT EXISTS "Blogs" (
      "Id" TEXT NOT NULL PRIMARY KEY,
      "Title" TEXT NOT NULL,
      "Excerpt" TEXT NOT NULL,
      "Category" TEXT NOT NULL,
      "Author" TEXT NOT NULL,
      "ReadTime" TEXT NOT NULL,
      "Content" TEXT NOT NULL,
      "TagsJson" TEXT NOT NULL,
      "Status" TEXT NOT NULL,
      "Featured" INTEGER NOT NULL DEFAULT 0,
      "CoverImage" TEXT NULL,
      "CreatedAtUtc" TEXT NOT NULL,
      "UpdatedAtUtc" TEXT NOT NULL
    )
  `);
}

async function ensureConsultationsTable() {
  await run(`
    CREATE TABLE IF NOT EXISTS "Consultations" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "UserId" INTEGER NOT NULL,
      "Name" TEXT NOT NULL,
      "Surname" TEXT NOT NULL,
      "Email" TEXT NOT NULL,
      "PhoneNumber" TEXT NOT NULL,
      "IdNumber" TEXT NULL,
      "Reason" TEXT NOT NULL,
      "Date" TEXT NOT NULL,
      "Time" TEXT NOT NULL,
      "CreatedAtUtc" TEXT NOT NULL
    )
  `);
}

async function ensureCalculatorsTable() {
  await run(`
    CREATE TABLE IF NOT EXISTS "Calculators" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "Slug" TEXT NOT NULL UNIQUE,
      "Title" TEXT NOT NULL,
      "ShortDescription" TEXT NOT NULL,
      "Category" TEXT NOT NULL,
      "Description" TEXT NULL,
      "FieldsJson" TEXT NOT NULL,
      "Formula" TEXT NOT NULL,
      "ResultLabel" TEXT NOT NULL,
      "Status" TEXT NOT NULL DEFAULT 'published',
      "CreatedAtUtc" TEXT NOT NULL,
      "UpdatedAtUtc" TEXT NOT NULL
    )
  `);
}

async function ensureOrdersTables() {
  await run(`
    CREATE TABLE IF NOT EXISTS "Orders" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "UserId" INTEGER NOT NULL,
      "TotalPrice" TEXT NOT NULL,
      "CreatedAtUtc" TEXT NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "OrderItems" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "OrderId" INTEGER NOT NULL,
      "ProductId" INTEGER NOT NULL,
      "Quantity" INTEGER NOT NULL,
      "UnitPrice" TEXT NOT NULL,
      "Color" TEXT NULL,
      "Size" TEXT NULL
    )
  `);
}

async function ensureMealPlansTable() {
  if (isOracle) {
    await run(`
      CREATE TABLE IF NOT EXISTS "MealPlans" (
        "UserId" NUMBER NOT NULL PRIMARY KEY,
        "PlanJson" CLOB NOT NULL,
        "UpdatedAtUtc" VARCHAR2(40) NOT NULL
      )
    `);
    return;
  }

  await run(`
    CREATE TABLE IF NOT EXISTS "MealPlans" (
      "UserId" INTEGER NOT NULL PRIMARY KEY,
      "PlanJson" TEXT NOT NULL,
      "UpdatedAtUtc" TEXT NOT NULL
    )
  `);
}

// Oracle mode: tables, triggers and procedures are created by
// oracle/endopail_oracle.sql, so only check the connection and admin roles.
async function initializeOracleDatabase() {
  const row = await get('SELECT COUNT(*) AS productCount FROM "Products"');
  console.log(`[bootstrap] Connected to Oracle (${row ? row.productCount : 0} products).`);

  for (const email of config.adminEmails) {
    await run('UPDATE "Users" SET "Role" = \'admin\' WHERE LOWER("Email") = ?', [email]);
  }

  await ensureMealPlansTable();
}

async function initializeDatabase() {
  if (isOracle) {
    await initializeOracleDatabase();
    return;
  }

  await ensureCoreTables();
  await ensureUsersRoleColumn();
  await ensureBlogsTable();
  await ensureConsultationsTable();
  await ensureCalculatorsTable();
  await ensureOrdersTables();
  await ensureMealPlansTable();
}

module.exports = { initializeDatabase };
