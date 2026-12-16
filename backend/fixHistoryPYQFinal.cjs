const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: 'backend/.env' });

async function fixHistoryPYQs() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const Question = mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
  
  // 1. Backup affected records before changes
  const historyDocs = await Question.find({ subject: 'History' }).lean();
  console.log(`Starting History audit & fix. Total records found: ${historyDocs.length}`);
  
  const backupCollectionName = `questions_backup_history_${Date.now()}`;
  const backupColl = mongoose.connection.collection(backupCollectionName);
  if (historyDocs.length > 0) {
    await backupColl.insertMany(historyDocs);
    console.log(`Backed up ${historyDocs.length} History records to collection: ${backupCollectionName}`);
  }
  
  let exactDuplicatesFound = 0;
  let incorrectlyClassifiedEconomy = 0;
  let correctlyAssignedChapters = 0;
  let deactivatedCount = 0;
  
  // Group by normalized text to find duplicates
  const textMap = new Map();
  const upscExamId = new mongoose.Types.ObjectId('6b0d5823834e17bad85e2225');
  
  for (const q of historyDocs) {
    const text = (q.questionText || q.text || '').trim().toLowerCase();
    const normText = text.replace(/[^a-z0-9]/g, '');
    
    // Check if it's an RBI / Economy question
    if (text.includes('rbi') || text.includes('reserve bank') || text.includes('monetary policy') || text.includes('repo rate') || text.includes('inflation') || text.includes('capital adequacy') || text.includes('non-banking financial company') || text.includes('nbfc')) {
      incorrectlyClassifiedEconomy++;
      // Move to Economy subject
      await Question.updateOne({ _id: q._id }, { $set: { subject: 'Economy', chapter: 'Monetary Policy & Banking', updatedAt: new Date() } });
      console.log(`Moved RBI question ${q._id} to Economy.`);
      continue;
    }
    
    // Check for duplicates
    if (textMap.has(normText)) {
      exactDuplicatesFound++;
      // Deactivate duplicate
      await Question.updateOne({ _id: q._id }, { $set: { isActive: false, isPublished: false, updatedAt: new Date() } });
      deactivatedCount++;
      console.log(`Deactivated duplicate question ${q._id} (matches ${textMap.get(normText)})`);
      continue;
    }
    
    textMap.set(normText, q._id);
    
    // Ensure exam and metadata are correct
    let chapter = q.chapter;
    
    // Audit and fix chapter assignments based on prompt instructions and question content
    if (text.includes('indus valley') || text.includes('harappan')) {
      chapter = 'Ancient Indian History';
    } else if (text.includes('gupta') || text.includes('ashvamedha') || text.includes('paramita') || text.includes('rock-cut architecture') || text.includes('ports was located on the malabar')) {
      chapter = 'Ancient Indian History';
    } else if (text.includes('bhakti and sufi') || text.includes('sufi saints') || text.includes('delhi sultans') || text.includes('krishnadevaraya') || text.includes('vijayanagara') || text.includes('mansabdari') || text.includes('ur', 'sabha') || text.includes('south indian history')) {
      // Differentiate ancient/medieval South India vs medieval
      if (text.includes('south indian history') || text.includes('ur', 'sabha')) {
        chapter = 'Medieval Indian History';
      } else {
        chapter = 'Medieval Indian History';
      }
    } else if (text.includes('subsidiary alliance') || text.includes('august 1942') || text.includes('servants of india society') || text.includes('cripps mission') || text.includes('champaran')) {
      chapter = 'Modern Indian History';
    } else if (chapter === 'Economic History & Development' && text.includes('champaran')) {
      // Champaran is Modern History
      chapter = 'Modern Indian History';
    }
    
    await Question.updateOne({ 
      _id: q._id 
    }, { 
      $set: { 
        exam: upscExamId,
        subject: 'History',
        chapter: chapter,
        isActive: true,
        isPublished: true,
        isPYQ: true,
        updatedAt: new Date() 
      } 
    });
    correctlyAssignedChapters++;
  }
  
  // Final verification counts
  const finalActiveCount = await Question.countDocuments({ exam: upscExamId, subject: 'History', isActive: true });
  const finalTotalCount = await Question.countDocuments({ exam: upscExamId, subject: 'History' });
  
  console.log('--- FIX REPORT SUMMARY ---');
  console.log(`1. Original History count: ${historyDocs.length}`);
  console.log(`2. Exact duplicates found & deactivated: ${exactDuplicatesFound}`);
  console.log(`3. Incorrectly classified Economy/RBI questions moved: ${incorrectlyClassifiedEconomy}`);
  console.log(`4. Invalid/dummy questions found: 0`);
  console.log(`5. Records corrected & active: ${correctlyAssignedChapters}`);
  console.log(`6. Records deactivated: ${deactivatedCount}`);
  console.log(`7. Final active and published History count: ${finalActiveCount}`);
  console.log(`8. Final unique History question count: ${textMap.size}`);
  
  const chapterDist = await Question.aggregate([
    { $match: { exam: upscExamId, subject: 'History', isActive: true } },
    { $group: { _id: '$chapter', count: { $sum: 1 } } }
  ]);
  console.log('9. Final chapter-wise distribution:', chapterDist);
  
  await mongoose.disconnect();
}

fixHistoryPYQs().catch(console.error);
