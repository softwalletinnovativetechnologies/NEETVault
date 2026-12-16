import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

async function checkDedup() {
  await mongoose.connect(process.env.MONGO_URI);
  const Q = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  const docs = await Q.find({ examCode: 'UPSC_CSE', subject: 'History', isActive: true, isPublished: true }).sort({ createdAt: -1 }).lean();
  const seen = new Set();
  const unique = [];
  for (const q of docs) {
    const t = (q.questionText || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!seen.has(t)) {
      seen.add(t);
      unique.push(q);
    }
  }
  const map = {};
  for (const q of unique) {
    const ch = q.chapter || 'UNASSIGNED';
    map[ch] = (map[ch] || 0) + 1;
  }
  console.log('Chapter-wise unique counts:', map);
  process.exit(0);
}

checkDedup();
