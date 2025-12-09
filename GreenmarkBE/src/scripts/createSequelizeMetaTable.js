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

async function createSequelizeMetaTable() {
    try {
        // Kiểm tra kết nối
        await sequelize.authenticate();
        console.log('✅ Connection has been established successfully.');
        console.log(`Database: ${dbConfig.database}`);
        console.log(`Host: ${dbConfig.host}:${dbConfig.port || 3306}\n`);

        // Kiểm tra xem bảng sequelizemeta đã tồn tại chưa
        const [results] = await sequelize.query(`
            SELECT TABLE_NAME 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = '${dbConfig.database}' 
            AND TABLE_NAME = 'SequelizeMeta'
        `);

        if (results.length > 0) {
            console.log('ℹ️  Table SequelizeMeta already exists.');
            
            // Kiểm tra các migrations đã chạy
            const [migrations] = await sequelize.query('SELECT * FROM SequelizeMeta');
            console.log(`📋 Found ${migrations.length} migrations already run.`);
            
            process.exit(0);
            return;
        }

        // Tạo bảng SequelizeMeta
        console.log('🔄 Creating SequelizeMeta table...');
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS SequelizeMeta (
                name VARCHAR(255) NOT NULL,
                PRIMARY KEY (name),
                UNIQUE KEY name (name)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        console.log('✅ SequelizeMeta table created successfully!');
        console.log('\n📝 You can now run migrations:');
        console.log('   npx sequelize-cli db:migrate\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating SequelizeMeta table:', error.message);
        console.error('\n🔍 Please check:');
        console.error('1. MySQL server is running');
        console.error(`2. Database "${dbConfig.database}" exists`);
        console.error('3. Username and password are correct');
        console.error(`4. Port is correct (current: ${dbConfig.port || 3306})`);
        console.error('\n💡 To create database manually:');
        console.error(`   CREATE DATABASE IF NOT EXISTS ${dbConfig.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
        process.exit(1);
    }
}

createSequelizeMetaTable();
