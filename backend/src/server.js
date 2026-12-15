const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/env');

async function start() {
  try {
    await connectDB();
    app.listen(config.port, () => {
      console.log(`DevTask API running on port ${config.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
