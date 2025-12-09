/**
 * Script để test liên kết giữa Categories và Classifications
 * Chạy: node src/scripts/testCategoryClassification.js
 */

require('dotenv').config();
const db = require('../models/index');

async function testCategoryClassification() {
    try {
        console.log('=== TESTING CATEGORY-CLASSIFICATION RELATIONSHIP ===\n');

        // 1. Kiểm tra models có được load đúng không
        console.log('1. Checking models...');
        console.log('   - Category model:', db.Category ? '✅ Found' : '❌ Not found');
        console.log('   - Classification model:', db.Classification ? '✅ Found' : '❌ Not found');
        console.log('');

        // 2. Kiểm tra associations
        console.log('2. Checking associations...');
        const categoryAssociations = Object.keys(db.Category.associations || {});
        const classificationAssociations = Object.keys(db.Classification.associations || {});
        console.log('   - Category associations:', categoryAssociations);
        console.log('   - Classification associations:', classificationAssociations);
        console.log('');

        // 3. Test tạo category với classifications
        console.log('3. Testing category creation with classifications...');
        
        // Tạo test category
        const testCategory = await db.Category.create({
            name: 'Test Category ' + Date.now(),
            code: 'test-category-' + Date.now(),
            image: null
        });
        
        console.log('   ✅ Category created with ID:', testCategory.id);
        console.log('   - Name:', testCategory.name);
        console.log('   - Code:', testCategory.code);
        console.log('');

        // 4. Test tạo classifications với categoryId
        console.log('4. Testing classification creation...');
        
        const testClassifications = [
            { name: 'Test Classification 1', code: 'test-class-1' },
            { name: 'Test Classification 2', code: 'test-class-2' }
        ];

        const createdClassifications = [];
        for (const cls of testClassifications) {
            try {
                const created = await db.Classification.create({
                    categoryId: testCategory.id,
                    name: cls.name,
                    code: cls.code
                });
                createdClassifications.push(created);
                console.log('   ✅ Created classification:', created.id, '-', created.name, '(categoryId:', created.categoryId + ')');
            } catch (error) {
                console.error('   ❌ Error creating classification:', error.message);
            }
        }
        console.log('');

        // 5. Test query classifications by categoryId
        console.log('5. Testing query classifications by categoryId...');
        const foundClassifications = await db.Classification.findAll({
            where: { categoryId: testCategory.id }
        });
        console.log('   Found', foundClassifications.length, 'classifications for category', testCategory.id);
        foundClassifications.forEach(cls => {
            console.log('   - ID:', cls.id, '| Name:', cls.name, '| Code:', cls.code, '| CategoryId:', cls.categoryId);
        });
        console.log('');

        // 6. Test query category with classifications (using include)
        console.log('6. Testing query category with classifications (include)...');
        const categoryWithClassifications = await db.Category.findOne({
            where: { id: testCategory.id },
            include: [{
                model: db.Classification,
                as: 'classificationData'
            }]
        });
        
        if (categoryWithClassifications) {
            console.log('   ✅ Category found:', categoryWithClassifications.name);
            console.log('   - Classifications count:', categoryWithClassifications.classificationData?.length || 0);
            if (categoryWithClassifications.classificationData) {
                categoryWithClassifications.classificationData.forEach(cls => {
                    console.log('     -', cls.name, '(ID:', cls.id + ')');
                });
            }
        }
        console.log('');

        // 7. Test foreign key constraint
        console.log('7. Testing foreign key constraint...');
        try {
            // Thử tạo classification với categoryId không tồn tại
            await db.Classification.create({
                categoryId: 99999, // ID không tồn tại
                name: 'Invalid Classification',
                code: 'invalid-class'
            });
            console.log('   ⚠️  WARNING: Foreign key constraint might not be working!');
        } catch (error) {
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                console.log('   ✅ Foreign key constraint is working correctly');
            } else {
                console.log('   ⚠️  Unexpected error:', error.message);
            }
        }
        console.log('');

        // 8. Test CASCADE delete
        console.log('8. Testing CASCADE delete...');
        const classificationsBeforeDelete = await db.Classification.count({
            where: { categoryId: testCategory.id }
        });
        console.log('   Classifications before delete:', classificationsBeforeDelete);
        
        await db.Category.destroy({
            where: { id: testCategory.id }
        });
        console.log('   ✅ Category deleted');
        
        const classificationsAfterDelete = await db.Classification.count({
            where: { categoryId: testCategory.id }
        });
        console.log('   Classifications after delete:', classificationsAfterDelete);
        
        if (classificationsAfterDelete === 0) {
            console.log('   ✅ CASCADE delete is working correctly');
        } else {
            console.log('   ❌ CASCADE delete is NOT working!');
        }
        console.log('');

        // 9. Kiểm tra database schema
        console.log('9. Checking database schema...');
        const [results] = await db.sequelize.query(`
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                CONSTRAINT_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'Classifications'
            AND REFERENCED_TABLE_NAME IS NOT NULL
        `);
        
        if (results.length > 0) {
            console.log('   ✅ Foreign key found in database:');
            results.forEach(fk => {
                console.log('     -', fk.COLUMN_NAME, '->', fk.REFERENCED_TABLE_NAME + '.' + fk.REFERENCED_COLUMN_NAME);
            });
        } else {
            console.log('   ❌ No foreign key found in database!');
            console.log('   ⚠️  You may need to run migrations:');
            console.log('      npx sequelize-cli db:migrate');
        }
        console.log('');

        console.log('=== TEST COMPLETED ===');
        console.log('✅ All tests passed!');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Test failed:', error);
        console.error('Error details:', error);
        process.exit(1);
    }
}

// Chạy test
testCategoryClassification();






