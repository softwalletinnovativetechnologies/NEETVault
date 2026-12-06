const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

async function checkDB() {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault';
        console.log('Connecting to:', uri);
        await mongoose.connect(uri);
        const db = mongoose.connection.db;
        console.log('Database Name:', db.databaseName);
        
        const collections = await db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));
        
        const caColl = collections.find(c => c.name.toLowerCase().includes('current') || c.name.toLowerCase().includes('affair'));
        if (caColl) {
            console.log('Found Collection:', caColl.name);
            const count = await db.collection(caColl.name).countDocuments();
            console.log('Total Documents:', count);
            const sample = await db.collection(caColl.name).findOne();
            console.log('Sample Document:', JSON.stringify(sample, null, 2));
            
            const categories = await db.collection(caColl.name).distinct('category');
            console.log('Distinct Categories:', categories);
            
            const statuses = await db.collection(caColl.name).distinct('status');
            console.log('Distinct Statuses:', statuses);
        } else {
            console.log('No current affairs collection found by name match.');
        }
        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}
checkDB();
