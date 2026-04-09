const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const connectDB = require('./config/db');
const { loadModels } = require('./services/faceService');
const sessionRoutes = require('./routes/session.routes');
const frameRoutes = require('./routes/frame.routes');
const eventRoutes = require('./routes/event.routes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/proctor/session', sessionRoutes);
app.use('/proctor/frame', frameRoutes);
app.use('/proctor/event', eventRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'proctor-service' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, async () => {
    console.log(`proctor-service running on port ${PORT}`);
    await connectDB();
    try {
        await loadModels();
    } catch (err) {
        console.error('face-api models failed to load:', err.message);
    }
});

module.exports = app;