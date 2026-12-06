const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkCollectionMapping() {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    
    // Check model name vs collection name
    const schema = new mongoose.Schema({ title: String, category: String });
    const M1 = mongoose.model('CurrentAffairs1', schema, 'currentaffairs');
    const count1 = await M1.countDocuments();
    console.log('Model with explicit collection "currentaffairs" count:', count1);

    const M2 = mongoose.model('CurrentAffairs2', schema); // defaults to "currentafftairs" pluralized or similar?
    console.log('M2 collection name:', M2.collection.name);
    const count2 = await M2.countDocuments();
    console.log('M2 count:', count2);

    await mongoose.disconnect();
}
checkCollectionMapping();
