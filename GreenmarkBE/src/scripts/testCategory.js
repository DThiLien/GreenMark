import db from "../models/index";
import categoryService from "../services/categoryService";

const testCategory = async () => {
    try {
        console.log('=== Testing Category Service ===\n');

        // Test 1: Check if Category model exists
        console.log('1. Checking Category model...');
        if (db.Category) {
            console.log('✓ Category model exists\n');
        } else {
            console.log('✗ Category model not found\n');
            return;
        }

        // Test 2: Count categories in database
        console.log('2. Counting categories in database...');
        const count = await db.Category.count();
        console.log(`✓ Found ${count} categories in database\n`);

        // Test 3: Get all categories
        console.log('3. Getting all categories...');
        const allCategories = await db.Category.findAll({
            limit: 5,
            attributes: ['id', 'name', 'code', 'createdAt']
        });
        console.log('Categories:', allCategories.map(c => ({
            id: c.id,
            name: c.name,
            code: c.code
        })));
        console.log('');

        // Test 4: Check if categories have images
        console.log('4. Checking category images...');
        const categoriesWithImages = await db.Category.findAll({
            attributes: ['id', 'name', 'image'],
            limit: 5
        });
        categoriesWithImages.forEach(cat => {
            if (cat.image) {
                const imageSize = Buffer.isBuffer(cat.image) ? cat.image.length : (typeof cat.image === 'string' ? cat.image.length : 0);
                console.log(`✓ Category "${cat.name}" (ID: ${cat.id}) has image - Size: ${imageSize} bytes`);
            } else {
                console.log(`✗ Category "${cat.name}" (ID: ${cat.id}) has NO image`);
            }
        });
        console.log('');

        // Test 5: Test getListCategoryService
        console.log('5. Testing getListCategoryService...');
        const listResult = await categoryService.getListCategoryService({
            limit: 10,
            offset: 0,
            keyword: ''
        });
        if (listResult.errCode === 0) {
            console.log(`✓ getListCategoryService works - Found ${listResult.count} categories`);
            if (listResult.data && listResult.data.length > 0) {
                const firstCat = listResult.data[0];
                console.log(`  First category: ${firstCat.name}`);
                console.log(`  Image type: ${typeof firstCat.image}`);
                console.log(`  Image length: ${firstCat.image ? firstCat.image.length : 0}`);
            }
        } else {
            console.log(`✗ getListCategoryService failed: ${listResult.errMessage}`);
        }
        console.log('');

        // Test 6: Test getAllCategoryService
        console.log('6. Testing getAllCategoryService...');
        const allResult = await categoryService.getAllCategoryService();
        if (allResult.errCode === 0) {
            console.log(`✓ getAllCategoryService works - Found ${allResult.data.length} categories`);
        } else {
            console.log(`✗ getAllCategoryService failed: ${allResult.errMessage}`);
        }
        console.log('');

        // Test 7: Check products related to categories
        console.log('7. Checking products related to categories...');
        const categories = await db.Category.findAll({ limit: 5 });
        for (const category of categories) {
            const productCount = await db.Product.count({
                where: { categoryId: category.code }
            });
            console.log(`  Category "${category.name}" (code: ${category.code}) has ${productCount} products`);
        }
        console.log('');

        console.log('=== Test Complete ===');
        process.exit(0);
    } catch (error) {
        console.error('Error testing Category:', error);
        process.exit(1);
    }
};

testCategory();

