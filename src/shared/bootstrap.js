const database = require('./database');
const blogSeeds = require('../modules/blogs/blogs.seed');

const { all, run, get, isOracle } = database;
const { config } = require('./config');

async function columnExists(tableName, columnName) {
  if (isOracle) {
    const row = await get(
      'SELECT COUNT(*) AS total FROM user_tab_columns WHERE table_name = ? AND column_name = ?',
      [tableName, columnName],
    );
    return Boolean(row && Number(row.total) > 0);
  }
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

async function ensureConsultationColumns() {
  const text = isOracle ? 'VARCHAR2(40)' : 'TEXT';
  const columns = [
    ['Topic', `${text} NULL`],
    ['VisitType', `${text} NULL`],
    ['Status', isOracle ? "VARCHAR2(20) DEFAULT 'pending'" : "TEXT NOT NULL DEFAULT 'pending'"],
    ['UpdatedAtUtc', `${text} NULL`],
  ];
  for (const [name, type] of columns) {
    if (!(await columnExists('Consultations', name))) {
      await run(`ALTER TABLE "Consultations" ADD ${isOracle ? '' : 'COLUMN '}"${name}" ${type}`);
    }
  }
}

// Cancelled appointments free their slot again.
async function updateOracleConsultationTrigger() {
  await database.execute(`
    CREATE OR REPLACE TRIGGER trg_consultations_no_double
    BEFORE INSERT ON "Consultations"
    FOR EACH ROW
    DECLARE
      v_taken NUMBER;
    BEGIN
      SELECT COUNT(*)
        INTO v_taken
        FROM "Consultations"
       WHERE "Date" = :NEW."Date"
         AND "Time" = :NEW."Time"
         AND NVL("Status", 'pending') IN ('pending', 'confirmed');

      IF v_taken > 0 THEN
        RAISE_APPLICATION_ERROR(-20003,
          'The ' || :NEW."Time" || ' slot on ' || :NEW."Date" ||
          ' is already booked. Please choose another time.');
      END IF;
    END;
  `);
}

async function ensureSeedHistoryTable() {
  await run(`
    CREATE TABLE IF NOT EXISTS "SeedHistory" (
      "SeedKey" ${isOracle ? 'VARCHAR2(150)' : 'TEXT'} NOT NULL PRIMARY KEY,
      "AppliedAtUtc" ${isOracle ? 'VARCHAR2(40)' : 'TEXT'} NOT NULL
    )
  `);
}

// Starter articles are inserted once. If the admin deletes one later,
// it stays deleted.
async function seedBlogs() {
  await ensureSeedHistoryTable();
  let added = 0;

  for (const article of blogSeeds) {
    const key = `blog:${article.id}`;
    const done = await get('SELECT "SeedKey" AS seedKey FROM "SeedHistory" WHERE "SeedKey" = ?', [key]);
    if (done) continue;

    const exists = await get('SELECT "Id" AS id FROM "Blogs" WHERE "Id" = ?', [article.id]);
    if (!exists) {
      await run(
        `
          INSERT INTO "Blogs"
            ("Id", "Title", "Excerpt", "Category", "Author", "ReadTime", "Content", "TagsJson", "Status", "Featured", "CoverImage", "CreatedAtUtc", "UpdatedAtUtc")
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          article.id,
          article.title,
          article.excerpt,
          article.category,
          article.author,
          article.readTime,
          article.content,
          JSON.stringify(article.tags),
          'published',
          article.featured ? 1 : 0,
          article.coverImage,
          article.createdAtUtc,
          article.createdAtUtc,
        ],
      );
      added += 1;
    }

    await run('INSERT INTO "SeedHistory" ("SeedKey", "AppliedAtUtc") VALUES (?, ?)', [
      key,
      new Date().toISOString(),
    ]);
  }

  if (added) {
    console.log(`[bootstrap] Added ${added} starter article(s).`);
  }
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

async function ensureNutritionTables() {
  await run(`
    CREATE TABLE IF NOT EXISTS "Foods" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "Name" TEXT NOT NULL UNIQUE,
      "Category" TEXT NOT NULL,
      "ServingSize" TEXT NOT NULL,
      "Calories" REAL NOT NULL,
      "CarbsG" REAL NOT NULL,
      "ProteinG" REAL NOT NULL,
      "FatG" REAL NOT NULL,
      "FiberG" REAL NOT NULL,
      "SugarG" REAL NOT NULL,
      "SodiumMg" REAL NOT NULL,
      "GlycemicIndex" INTEGER NOT NULL DEFAULT 0
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "NutritionTargets" (
      "UserId" INTEGER NOT NULL PRIMARY KEY,
      "Goal" TEXT NOT NULL DEFAULT 'General',
      "CaloriesTarget" INTEGER NOT NULL,
      "CarbsTarget" INTEGER NOT NULL,
      "ProteinTarget" INTEGER NOT NULL,
      "FatTarget" INTEGER NOT NULL,
      "SugarTarget" INTEGER NOT NULL,
      "SodiumTarget" INTEGER NOT NULL,
      "UpdatedAtUtc" TEXT NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "MealLogs" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "UserId" INTEGER NOT NULL,
      "FoodId" INTEGER NOT NULL,
      "MealType" TEXT NOT NULL,
      "Servings" REAL NOT NULL,
      "LogDate" TEXT NOT NULL,
      "Calories" REAL,
      "CarbsG" REAL,
      "ProteinG" REAL,
      "FatG" REAL,
      "FiberG" REAL,
      "SugarG" REAL,
      "SodiumMg" REAL,
      "CreatedAtUtc" TEXT NOT NULL
    )
  `);
  await run('CREATE INDEX IF NOT EXISTS "IX_MealLogs_UserDate" ON "MealLogs" ("UserId", "LogDate")');

  await run(`
    CREATE TABLE IF NOT EXISTS "DailyNutrition" (
      "UserId" INTEGER NOT NULL,
      "LogDate" TEXT NOT NULL,
      "Calories" REAL NOT NULL DEFAULT 0,
      "CarbsG" REAL NOT NULL DEFAULT 0,
      "ProteinG" REAL NOT NULL DEFAULT 0,
      "FatG" REAL NOT NULL DEFAULT 0,
      "FiberG" REAL NOT NULL DEFAULT 0,
      "SugarG" REAL NOT NULL DEFAULT 0,
      "SodiumMg" REAL NOT NULL DEFAULT 0,
      "MealCount" INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY ("UserId", "LogDate")
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "NutritionAlerts" (
      "Id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "UserId" INTEGER NOT NULL,
      "LogDate" TEXT NOT NULL,
      "Nutrient" TEXT NOT NULL,
      "Amount" REAL NOT NULL,
      "Target" REAL NOT NULL,
      "Message" TEXT NOT NULL,
      "CreatedAt" TEXT NOT NULL,
      UNIQUE ("UserId", "LogDate", "Nutrient")
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS "WeeklyNutritionReport" (
      "UserId" INTEGER NOT NULL PRIMARY KEY,
      "CustomerName" TEXT,
      "Goal" TEXT,
      "WeekStart" TEXT NOT NULL,
      "WeekEnd" TEXT NOT NULL,
      "DaysLogged" INTEGER NOT NULL,
      "DaysOnTarget" INTEGER NOT NULL,
      "AdherencePct" REAL NOT NULL,
      "AvgCalories" REAL NOT NULL,
      "AvgCarbsG" REAL NOT NULL,
      "AvgSugarG" REAL NOT NULL,
      "AlertCount" INTEGER NOT NULL,
      "Recommendation" TEXT NOT NULL,
      "GeneratedAt" TEXT NOT NULL
    )
  `);

  const row = await get('SELECT COUNT(*) AS total FROM "Foods"');
  if (!row || Number(row.total) === 0) {
    const foods = require('../modules/nutrition/nutrition.foods');
    for (const food of foods) {
      await run(
        `INSERT INTO "Foods" ("Name", "Category", "ServingSize", "Calories", "CarbsG", "ProteinG",
           "FatG", "FiberG", "SugarG", "SodiumMg", "GlycemicIndex")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        food,
      );
    }
  }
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
  await ensureConsultationColumns();
  try {
    await updateOracleConsultationTrigger();
  } catch (error) {
    console.warn(`[bootstrap] Could not update TRG_CONSULTATIONS_NO_DOUBLE: ${error.message}`);
  }
  await seedBlogs();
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
  await ensureNutritionTables();
  await ensureMealPlansTable();
  await ensureConsultationColumns();
  await seedBlogs();
}

module.exports = { initializeDatabase };
