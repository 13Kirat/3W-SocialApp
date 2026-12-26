const app = require('./app');
const env = require('./config/env');
const { connectDatabase } = require('./config/db');

async function start() {
  await connectDatabase(env.mongoUri);
  // Express 5 reports listen errors (such as a busy port) to this callback.
  app.listen(env.port, (error) => {
    if (error) {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    }
    console.log(`API listening on port ${env.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
