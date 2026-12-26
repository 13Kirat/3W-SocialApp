const mongoose = require('mongoose');

const connectDatabase = (uri) => mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

module.exports = { connectDatabase };
