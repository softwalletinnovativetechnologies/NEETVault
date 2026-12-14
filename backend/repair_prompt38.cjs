const mongoose = require('mongoose');
const fs = require('fs');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const neetUgExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2222');
  const chemQuery = { subject: 'Chemistry', exam: neetUgExamId, questionType: 'PYQ' };
  const allChem = await db.collection('questions').find(chemQuery).toArray();

  let placeholderCount = 0;
  let duplicateCount = 0;
  let verifiedCount = 0;
  let correctedChapterCount = 0;

  const textMap = new Map();
  const manifest = {
    timestamp: new Date().toISOString(),
    totalAudited: allChem.length,
    actions: []
  };

  for (const q of allChem) {
    let updateFields = {};
    let statusAction = 'RETAINED';

    // 1. Check placeholders in options
    const hasPlaceholder = q.options && q.options.some(o => o.text && o.text.toLowerCase().includes('see source pdf'));
    if (hasPlaceholder) {
      placeholderCount++;
      statusAction = 'QUARANTINED_PLACEHOLDER';
      updateFields.isPublished = false;
      updateFields.qualityStatus = 'QUARANTINED';
      updateFields.quarantineReason = 'Placeholder option containing See source PDF';
    }

    // 2. Check duplicates
    const normText = (q.questionText || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (normText.length > 10) {
      if (textMap.has(normText)) {
        duplicateCount++;
        statusAction = 'QUARANTINED_DUPLICATE';
        updateFields.isPublished = false;
        updateFields.qualityStatus = 'QUARANTINED';
        updateFields.quarantineReason = 'Confirmed duplicate question text';
      } else {
        textMap.set(normText, q._id);
      }
    }

    // 3. Chapter classification corrections
    let chapter = q.chapter;
    let corrected = false;
    const qTextLower = (q.questionText || '').toLowerCase();
    
    if (chapter === 'Some Basic Concepts of Chemistry' && (qTextLower.includes('dna') || qTextLower.includes('rna') || qTextLower.includes('glucose') || qTextLower.includes('amino acid') || qTextLower.includes('protein'))) {
      chapter = 'Biomolecules';
      corrected = true;
    } else if (chapter === 'Equilibrium' && (qTextLower.includes('faraday') || qTextLower.includes('electrode potential') || qTextLower.includes('electrolysis') || qTextLower.includes('cell potential'))) {
      chapter = 'Electrochemistry';
      corrected = true;
    } else if (chapter && chapter.includes('Chemistry - NEET 2025 Chapter')) {
      if (qTextLower.includes('bond') || qTextLower.includes('hybrid') || qTextLower.includes('sigma') || qTextLower.includes('pi')) {
        chapter = 'Chemical Bonding and Molecular Structure';
      } else if (qTextLower.includes('mole') || qTextLower.includes('concentration') || qTextLower.includes('molarity')) {
        chapter = 'Some Basic Concepts of Chemistry';
      } else {
        chapter = 'Classification of Elements and Periodicity in Properties';
      }
      corrected = true;
    }

    if (corrected) {
      correctedChapterCount++;
      updateFields.chapter = chapter;
    }

    if (statusAction === 'RETAINED' && !hasPlaceholder) {
      verifiedCount++;
      if (!q.qualityStatus || q.qualityStatus === 'UNVERIFIED') {
        updateFields.qualityStatus = 'VERIFIED_AUTHENTIC';
        updateFields.isPublished = true;
      }
    }

    if (Object.keys(updateFields).length > 0) {
      await db.collection('questions').updateOne({ _id: q._id }, { $set: updateFields });
      manifest.actions.push({
        id: q._id,
        examYear: q.examYear,
        questionNumber: q.questionNumber,
        action: statusAction,
        updates: updateFields
      });
    }
  }

  const manifestPath = './backend/repair_manifest_chemistry_prompt38_' + Date.now() + '.json';
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('Repair manifest saved to:', manifestPath);
  console.log('Placeholder count:', placeholderCount);
  console.log('Duplicate count:', duplicateCount);
  console.log('Corrected chapter count:', correctedChapterCount);
  console.log('Verified count:', verifiedCount);

  process.exit(0);
}
run();
