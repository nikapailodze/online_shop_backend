/*
 * Database entry point.
 * Picks the storage engine from DB_CLIENT:
 *   DB_CLIENT=oracle  -> Oracle Database (database.oracle.js)
 *   anything else     -> original SQLite file (database.sqlite.js)
 * Both modules export the same run/get/all/transaction API, so the
 * services do not need to know which engine is active.
 */
const { config } = require('./config');

const isOracle = config.dbClient === 'oracle';
const engine = isOracle
  ? require('./database.oracle')
  : require('./database.sqlite');

module.exports = {
  ...engine,
  isOracle,
};
