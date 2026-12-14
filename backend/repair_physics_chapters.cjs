const fs = require('fs');
const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neetvault');
  const db = mongoose.connection.db;
  const col = db.collection('questions');

  const backupPath = 'backend/backup_physics_pyq_prompt39_1797144151852.json';
  if (!fs.existsSync(backupPath)) {
    console.error('Prompt 39 backup not found!');
    process.exit(1);
  }
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  console.log('Loaded Prompt 39 backup with', backupData.length, 'records.');

  for (const doc of backupData) {
    const idStr = doc._id.toString();
    const dbDoc = await col.findOne({ _id: new mongoose.Types.ObjectId(idStr) });
    if (!dbDoc) continue;

    let isModified = false;
    const actionRecord = { id: idStr, originalText: dbDoc.questionText, changes: [] };

    if (dbDoc.chapter === 'Physics and Measurement') {
      const txt = (dbDoc.questionText || '').toLowerCase();
      let newChapter = 'Mechanics';

      if (/experiment.*quantities.*measured|fundamental units|dimension|significant figures|error/i.test(txt)) {
        newChapter = 'Physics and Measurement';
      } else if (/explosion|rock|balloon.*descending|lift|pulley|friction|block|mass.*mg|inclined plane|collision|momentum|force.*acts on a body|bullet/i.test(txt)) {
        newChapter = 'Laws of Motion';
      } else if (/rolls up.*curved surface|moment of inertia|torque|radius of gyration|angular velocity|axis of rotation|rotational/i.test(txt)) {
        newChapter = 'Rotational Motion';
      } else if (/work.*done|kinetic energy|potential energy|power.*crane|spring.*stretched|conservative force/i.test(txt)) {
        newChapter = 'Work, Energy and Power';
      } else if (/projectile|velocity.*angle|rain.*umbrella|river.*boat|particle.*position coordinates.*x, y/i.test(txt)) {
        newChapter = 'Motion in a Plane';
      } else if (/wire.*same material|young.*modulus|stress|strain|surface tension|viscosity|terminal velocity|reynolds|pressure.*liquid|buoyant/i.test(txt)) {
        newChapter = 'Properties of Bulk Matter';
      } else if (/v-t diagram|p-v diagram|heat.*engine|carnot|adiabatic|isothermal|thermodynamics|first law|internal energy|specific heat|molar heat/i.test(txt)) {
        newChapter = 'Thermodynamics';
      } else if (/rms speed|degrees of freedom|kinetic theory|mean free path|pressure of gas/i.test(txt)) {
        newChapter = 'Kinetic Theory of Gases';
      } else if (/simple harmonic|pendulum|time period.*oscillation|shm|wave equation|frequency.*pipe.*open|closed organ pipe|beats|doppler effect|transverse wave/i.test(txt)) {
        if (/pendulum|oscillation|shm|time period/i.test(txt)) {
          newChapter = 'Oscillations';
        } else {
          newChapter = 'Waves';
        }
      } else if (/pith balls.*charges|electric field|electric potential|electric dipole|gaussian surface|capacitance|capacitor|potential energy of system of charges/i.test(txt)) {
        newChapter = 'Electrostatics';
      } else if (/drift velocity|current electricity|ohm.*law|wheatstone bridge|potentiometer|cell.*internal resistance|kirchhoff/i.test(txt)) {
        newChapter = 'Current Electricity';
      } else if (/magnetic field|solenoid|cyclotron|moving coil galvanometer|magnetic dipole|susceptibility|paramagnetic|diamagnetic|ferromagnetic|oersted|ampere law/i.test(txt)) {
        newChapter = 'Magnetic Effects of Current and Magnetism';
      } else if (/electromagnetic induction|magnetic flux|eddy current|self inductance|mutual inductance|lenz.*law|faraday.*law/i.test(txt)) {
        newChapter = 'Electromagnetic Induction';
      } else if (/alternating current|lc oscillations|transformer|resonant frequency|power factor|impedance|rms current/i.test(txt)) {
        newChapter = 'Alternating Currents';
      } else if (/electromagnetic waves|displacement current|speed of light in vacuum/i.test(txt)) {
        newChapter = 'Electromagnetic Waves';
      } else if (/concave lens|convex mirror|refractive index|prism|total internal reflection|lens maker|interference|young.*double slit|diffraction|polarisation|resolving power/i.test(txt)) {
        if (/interference|diffraction|polarisation|young.*double slit/i.test(txt)) {
          newChapter = 'Wave Optics';
        } else {
          newChapter = 'Ray Optics and Optical Instruments';
        }
      } else if (/photoelectric effect|de broglie|wavelength|photon|bohr model|energy level|radioactive|half life|alpha decay|beta decay|nuclear binding energy|mass defect/i.test(txt)) {
        if (/radioactive|half life|nucleus|binding energy/i.test(txt)) {
          newChapter = 'Nuclei';
        } else if (/bohr model|energy level|hydrogen spectrum/i.test(txt)) {
          newChapter = 'Atoms';
        } else {
          newChapter = 'Dual Nature of Radiation and Matter';
        }
      } else if (/logic circuit|gate|pn junction|diode|transistor|amplifier|rectifier|zener diode/i.test(txt)) {
        newChapter = 'Semiconductor Electronics';
      }

      if (newChapter !== dbDoc.chapter) {
        const oldChapter = dbDoc.chapter;
        dbDoc.chapter = newChapter;
        isModified = true;
        actionRecord.changes.push({
          field: 'chapter',
          old: oldChapter,
          new: newChapter,
          reason: 'Corrected chapter classification based on physical concept tested in question text.'
        });
      }
    }

    if (isModified) {
      modifiedCount++;
      repairManifest.actions.push(actionRecord);
      await col.updateOne(
        { _id: dbDoc._id },
        { $set: { chapter: dbDoc.chapter } }
      );
    }
  }

  const manifestPath = 'backend/repair_manifest_physics_prompt41_' + timestamp + '.json';
  fs.writeFileSync(manifestPath, JSON.stringify(repairManifest, null, 2));
  console.log('Chapter repair completed successfully.');
  console.log('Manifest created:', manifestPath);
  console.log('Total records chapter-corrected:', modifiedCount);

  await mongoose.disconnect();
}
run();

  const timestamp = Date.now();
  const repairManifest = { prompt: 'PROMPT 41', timestamp, actions: [] };
  let modifiedCount = 0;
