// Runs the API against a temporary in-memory MongoDB, so no database setup is
// needed for local development. All data is lost when the process stops.
const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('minisocial');
  require('../src/server');
})();
