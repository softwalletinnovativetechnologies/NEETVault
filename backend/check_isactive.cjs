const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkCollection() {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    const sample = await db.collection('currentaffairs').findOne({});
    console.log('Sample keys:', Object.keys(sample));
    console.log('isActive value:', sample.isActive, typeof sample.isActive);
    const countActive = await db.collection('currentaffairs').countDocuments({ isActive: true });
    console.log('Count with isActive: true:', countActive);
    const countAll = await db.collection('currentaffairs').countDocuments({});
    console.log('Total count:', countAll);
    await mongoose.disconnect();
}
checkCollection();
