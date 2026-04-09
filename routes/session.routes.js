const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const { createSession } = require('../services/sessionService');

router.post('/create', async (req, res) => {
    try {
        const { courseId, elementId, orgId, loginId, proctorEventName } = req.body;

        if (!courseId || !elementId || !orgId || !loginId || !proctorEventName) {
            return res.status(400).json({
                status: false,
                message: 'Missing required fields',
            });
        }

        const { sessionToken, sessionId } = await createSession({
            courseId,
            elementId,
            orgId,
            loginId,
            proctorEventName,
        });

        return res.status(200).json({
            status: true,
            sessionToken,
            sessionId,
        });
    } catch (err) {
        console.error('create session error:', err.message);
        return res.status(500).json({
            status: false,
            message: 'Failed to create session',
        });
    }
});

router.post('/complete', async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) {
            return res.status(400).json({ status: false, message: 'sessionId is required' });
        }

        const session = await Session.findOneAndUpdate(
            { sessionId },
            { status: 'DONE', endTime: new Date() },
            { new: true }
        );

        if (!session) {
            return res.status(404).json({ status: false, message: 'Session not found' });
        }

        return res.status(200).json({
            status: true,
            sessionId,
            creditScore: session.creditScore,
            totalAnomalies: session.anomalies.length,
        });
    } catch (err) {
        console.error('session complete error:', err.message);
        return res.status(500).json({ status: false, message: 'Failed to complete session' });
    }
});

module.exports = router;