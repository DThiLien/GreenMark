const { Sequelize } = require('sequelize');
const config = require('../config/config.json');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
        host: dbConfig.host,
        port: dbConfig.port || 3306,
        dialect: dbConfig.dialect,
        logging: console.log,
    }
);

async function forceDropSequelizeMeta() {
    try {
        await sequelize.authenticate();
        console.log('✅ Connection established.');

        console.log('🗑️ Attempting to DROP table SequelizeMeta...');
        await sequelize.query('DROP TABLE IF EXISTS SequelizeMeta');
        console.log('✅ DROP executed successfully (if it existed).');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error dropping table:', error.message);
        process.exit(1);
    }
}

forceDropSequelizeMeta();
