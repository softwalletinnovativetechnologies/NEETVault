const mongoose = require('mongoose');
require('dotenv').config();
const { getPYQSubjects } = require('./backend/src/controllers/question.controller.js');
// Wait, controllers use ES modules or CommonJS? Let's check package.json
