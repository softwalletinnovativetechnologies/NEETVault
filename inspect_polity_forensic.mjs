import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/neetvault');
  const db = mongoose.connection.db;

  const polityRecords = await db.collection('questions').find({
    examCode: 'UPSC_CSE',
    subject: 'Polity'
  }).toArray();

  console.log('=== FORENSIC REPORT: UPSC CSE POLITY PYQ INSPECTION ===');
  console.log('Total Polity PYQ records:', polityRecords.length);

  const textMap = {};
  const yearCounts = {};
  const duplicateGroups = [];
  let placeholderCount = 0;
  let missingOrInvalidOptionsCount = 0;

  polityRecords.forEach(r => {
    const txt = (r.questionText || '').trim();
    if (!textMap[txt]) {
      textMap[txt] = [];
    }
    textMap[txt].push(r._id.toString());

    const yr = r.year || r.examYear || 'Unknown';
    yearCounts[yr] = (yearCounts[yr] || 0) + 1;

    if (/^UPSC CSE \d{4} Polity Question #\d+$/i.test(txt) || r.paperCode?.includes('MAINS')) {
      placeholderCount++;
    }

    if (!r.options || !Array.isArray(r.options) || r.options.length !== 4) {
      missingOrInvalidOptionsCount++;
    }
  });

  const uniqueTextCount = Object.keys(textMap).length;
  console.log('Unique question text count:', uniqueTextCount);

  Object.entries(textMap).forEach(([txt, ids]) => {
    if (ids.length > 1) {
      duplicateGroups.push({ text: txt.substring(0, 60), count: ids.length, ids });
    }
  });

  console.log('Duplicate groups count:', duplicateGroups.length);
  duplicateGroups.forEach((g, idx) => {
    console.log(`[Duplicate Group ${idx+1}] Count: ${g.count} | Text: "${g.text}..." | IDs:`, g.ids);
  });

  console.log('Year-wise record counts:', yearCounts);
  console.log('Placeholder/fabricated question counts:', placeholderCount);
  console.log('Records with missing or invalid options:', missingOrInvalidOptionsCount);

  process.exit(0);
}

run();
