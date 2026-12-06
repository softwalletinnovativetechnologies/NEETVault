const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

const currentAffairsSchema = new mongoose.Schema({
    title: String,
    category: String,
    isActive: Boolean
}, { collection: 'currentaffairs' });

const CurrentAffairs = mongoose.model('CurrentAffairs', currentAffairsSchema);

async function checkModelName() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Model collection name:', CurrentAffairs.collection.name);
    
    const counts = await CurrentAffairs.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);
    console.log('Mongoose aggregate result count:', counts.length);
    console.log('Mongoose aggregate result:', counts);
    
    await mongoose.disconnect();
}
checkModelName();
