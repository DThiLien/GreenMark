import { Sequelize } from 'sequelize';
import fs from 'fs';
import path from 'path';

// For Babel compatibility, use process.cwd() relative path
const env = process.env.NODE_ENV || 'development';
const configPath = path.resolve(process.cwd(), 'src', 'config', 'config.json');
const configData = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const config = configData[env];

// Sử dụng cấu hình từ config.json
const sequelize = new Sequelize(config.database, config.username, config.password, {
    host: config.host,
    port: config.port || 3306,
    dialect: config.dialect,
    logging: config.logging || false,
    timezone: config.timezone || '+07:00',
});

let connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');
        console.log(`Database: ${config.database}`);
        console.log(`Host: ${config.host}:${config.port || 3306}`);
        
        // Kiểm tra các bảng trong database
        const [results] = await sequelize.query("SHOW TABLES");
        const tableCount = results.length;
        
        console.log(`\n📊 Database Information:`);
        console.log(`   Tables found: ${tableCount}`);
        
        if (tableCount === 0) {
            console.log('\n⚠️  WARNING: No tables found in database!');
            console.log('   Please run migrations to create tables:');
            console.log('   cd GreenmarkBE');
            console.log('   npx sequelize-cli db:migrate');
        } else {
            console.log(`   Tables: ${results.map(r => Object.values(r)[0]).join(', ')}`);
        }
        
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        console.error('Please check:');
        console.error('1. MySQL server is running');
        console.error('2. Database "greenmark" exists');
        console.error('3. Username and password are correct');
        console.error('4. Port is correct (current: ' + (config.port || 3306) + ')');
    }
}

export default connectDB;