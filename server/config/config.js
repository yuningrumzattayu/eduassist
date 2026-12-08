const path = require('node:path');

require('dotenv').config({
  path: path.resolve(__dirname, '..', '.env'),
  quiet: true,
});

const developmentDatabase = process.env.DB_NAME || 'eduassist_db';
const testDatabase = process.env.DB_TEST_NAME || 'eduassist_test';
if (developmentDatabase === testDatabase ||
    [developmentDatabase, testDatabase].some(name => Buffer.byteLength(name) > 63)) {
  throw new Error('Gunakan dua nama database berbeda, masing-masing maksimal 63 byte');
}

const commonConfig = {
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || null,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
  logging: false,
  seederStorage: 'sequelize',
  define: {
    underscored: true,
    freezeTableName: true,
  },
};

module.exports = {
  development: {
    ...commonConfig,
    database: developmentDatabase,
  },
  test: {
    ...commonConfig,
    database: testDatabase,
  },
};
