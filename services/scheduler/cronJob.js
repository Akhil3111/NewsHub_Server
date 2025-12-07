const cron = require('node-cron');
const { runNewsPipeline } = require('./pipeline'); // Import the orchestrator

/**
 * Initializes and starts the recurring news pipeline job.
 * Runs every 15 minutes.
 * Cron expression: * /15 * * * *
 * (Minute: 0-59, Hour: 0-23, Day of Month: 1-31, Month: 1-12, Day of Week: 0-6)
 */
const startNewsPipeline = () => {
    // We will start the pipeline immediately and then on schedule
    runNewsPipeline(); // Run on startup

    // Schedule the task to run every 15 minutes
    cron.schedule('*/15 * * * *', () => {
        console.log('----------------------------------------------------');
        console.log('🤖 Scheduled Cron Job triggered (every 15 minutes)...');
        console.log('----------------------------------------------------');
        runNewsPipeline();
    });

    console.log('⌛ Background Cron Job for data processing is scheduled to run every 15 minutes.');
};

module.exports = { startNewsPipeline };