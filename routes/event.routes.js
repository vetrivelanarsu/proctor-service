const express = require('express');
const router = express.Router();
const { processAnomaly } = require('../services/scoreService');

router.post('/anomaly', async (req, res) => {
    try {
        const { sessionId, type, metadata } = req.body;

        if (!sessionId || !type) {
            return res.status(400).json({
                status: false,
                message: 'sessionId and type are required',
            });
        }

        const result = await processAnomaly({ sessionId, type, source: 'CLIENT', metadata });

        return res.status(200).json({
            status: true,
            ...result,
        });
    } catch (err) {
        console.error('anomaly event error:', err.message);
        return res.status(500).json({
            status: false,
            message: err.message,
        });
    }
});

module.exports = router;