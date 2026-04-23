const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const brandRoutes = require('./routes/brandRoutes');
const errorHandler = require('./middleware/errorHandler');
const { initDatabase } = require('./models/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// API routes
app.use('/api/brands', brandRoutes);

// Serve index.html for root route


app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
    try {
        await initDatabase();
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();