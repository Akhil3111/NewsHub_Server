// server.js

// ----------------------------------------------------
// 1. CORE SETUP: Load Environment Variables and Modules
// ----------------------------------------------------
require('dotenv').config(); 

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { startNewsPipeline } = require('./services/scheduler/cronJob'); 
// NOTE: express-async-handler is used within controllers, so no need to import here.

// ----------------------------------------------------
// 2. ROUTE IMPORTS
// ----------------------------------------------------
// Public (Article/Summary) Routes
const articleRoutes = require('./routes/articleRoutes'); 
// Dedicated Summary Routes (following the fix in the previous discussion)
const summaryRoutes = require('./routes/summaryRoutes'); 
// Authentication Routes
const authRoutes = require('./routes/authRoutes'); 
// Protected (User) Routes
const quizRoutes = require('./routes/quizRoutes');     
const bookmarkRoutes = require('./routes/bookmarkRoutes'); 
// NOTE: You will need an errorHandler middleware file (e.g., in middleware/errorHandler.js)
// but for a college project, standard error handling via express-async-handler is often sufficient.


const PORT = process.env.PORT || 5000;

// ----------------------------------------------------
// 3. INITIALIZATION
// ----------------------------------------------------

// Initialize Express App
const app = express();

// Connect to Database
connectDB(); 

// ----------------------------------------------------
// 4. MIDDLEWARE SETUP
// ----------------------------------------------------

// CORS: Allows requests from the React frontend (running on a different port)
app.use(cors()); 

// Body Parsers: Middleware to parse JSON and URL-encoded data from request body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----------------------------------------------------
// 5. ROUTE HANDLING (API Endpoints)
// ----------------------------------------------------

// Basic Test Route
app.get('/', (req, res) => {
    res.send('Unified Digital Newspaper Platform API is running...');
});

// --- Public Endpoints ---
app.use('/api/articles', articleRoutes); 
app.use('/api/summary', summaryRoutes); 
app.use('/api/auth', authRoutes);

// --- Protected Endpoints (Requires JWT) ---
app.use('/api/quiz', quizRoutes);      
app.use('/api/bookmark', bookmarkRoutes); 


// ----------------------------------------------------
// 6. SERVER START & CRON JOB INITIALIZATION
// ----------------------------------------------------

app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n\t🌐 Express Server running on port ${PORT}`);
    
    // Initialize the background data processing job (RSS Fetching, AI, Clustering)
    // This runs independently of user API requests.
    startNewsPipeline(); 
});