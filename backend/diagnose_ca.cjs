const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function diagnose() {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    const count = await db.collection('currentaffairs').countDocuments({});
    console.log('Total documents in currentaffairs:', count);

    const sample = await db.collection('currentaffairs').findOne({});
    console.log('Sample category:', sample.category);

    const agg = await db.collection('currentaffairs').aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } }
    ]).toArray();
    console.log('Aggregation result:', agg);
    await mongoose.disconnect();
}
diagnose();
