const path = require('node:path');

require('dotenv').config({
  path: path.resolve(__dirname, '..', '.env'),
  quiet: true,
});

const commonConfig = {
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || null,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    freezeTableName: true,
  },
};

module.exports = {
  development: {
    ...commonConfig,
    database: process.env.DB_NAME || 'eduassist_db',
  },
  test: {
    ...commonConfig,
    database: process.env.DB_TEST_NAME || 'eduassist_test',
  },
};
