const mongoose = require('mongoose');
const Tour = require('./models/tourModel');
const DB = 'mongodb://localhost:27017/natours';
const id = '69ceb96f029c62fb9b426473';

(async () => {
  try {
    await mongoose.connect(DB);
    const tour = await Tour.findById(id);
    console.log('id:', id);
    console.log('found:', !!tour);
    console.log('tour:', tour);
    await mongoose.disconnect();
  } catch (err) {
    console.error('error:', err);
    process.exit(1);
  }
})();
