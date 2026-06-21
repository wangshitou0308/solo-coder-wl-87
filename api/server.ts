import app from './app.js';
import cron from 'node-cron';
import { runInspection } from './services/inspectionService.js';

const PORT = 3001;

const server = app.listen(PORT, () => {
  console.log(`Server ready on port ${PORT}`);
  console.log('Starting scheduled chain integrity inspection (every hour)...');
  cron.schedule('0 * * * *', () => {
    console.log(`[${new Date().toISOString()}] Running scheduled chain inspection...`);
    try {
      const result = runInspection('scheduled');
      console.log(
        `Scheduled inspection completed: ${result.record.result}, ` +
        `valid=${result.record.validNodes}, invalid=${result.record.invalidNodes}, ` +
        `alerts=${result.alertsCreated}`,
      );
    } catch (err) {
      console.error('Scheduled inspection failed:', err);
    }
  });
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
