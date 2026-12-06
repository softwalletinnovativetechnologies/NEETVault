const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkModel() {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    const collName = mongoose.model('CurrentAffairs', new mongoose.Schema({}, { strict: false })).collection.name;
    console.log('Mongoose collection name:', collName);
    const count = await mongoose.model('CurrentAffairs').countDocuments({});
    console.log('Mongoose count:', count);
    await mongoose.disconnect();
}
checkModel();
