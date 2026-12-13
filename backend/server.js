const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');
console.log("Task routes loaded successfully");

app.use(express.json());
app.use(cors());
app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes);
app.get('/check', (req, res) => {
    res.send('Main server is working!');
});
// MongoDB connection

mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
})
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
        console.log("Error Details:", error.reason);
    });


// Test API
app.get('/', (req, res) => {
    res.send('Frigga Project Backend is Running!');
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});