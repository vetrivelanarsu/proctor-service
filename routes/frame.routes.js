const express = require('express');
const router = express.Router();
const { upload } = require('../services/storageService');
const { extractDescriptor, compareFaces } = require('../services/faceService');
const Session = require('../models/Session');

router.post('/reference/upload', upload.single('photo'), async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId || !req.file) {
            return res.status(400).json({ status: false, message: 'sessionId and photo are required' });
        }

        const imagePath = req.file.path;
        const descriptor = await extractDescriptor(imagePath);

        if (!descriptor) {
            return res.status(400).json({
                status: false,
                message: 'No face detected. Please retake.',
            });
        }

        await Session.findOneAndUpdate(
            { sessionId },
            {
                faceDescriptor:     descriptor,
                referencePhotoPath: imagePath,
                status:             'ACTIVE',
            }
        );

        return res.status(200).json({
            status: true,
            message: 'Reference photo processed successfully',
        });
    } catch (err) {
        console.error('reference upload error:', err.message);
        return res.status(500).json({ status: false, message: 'Failed to process reference photo' });
    }
});

router.post('/frame/upload', upload.single('frame'), async (req, res) => {
    try {
        const { sessionId } = req.body;
        const session = await Session.findOne({ sessionId });

        if (!session) {
            return res.status(404).json({ status: false, message: 'Session not found' });
        }

        if (!session.faceDescriptor) {
            return res.status(400).json({ status: false, message: 'No reference descriptor found' });
        }

        const result = await compareFaces(req.file.path, session.faceDescriptor);

        if (result.anomaly) {
            const { processAnomaly } = require('../services/scoreService');
            await processAnomaly({
                sessionId,
                type:   result.anomaly,
                source: 'SERVER',
                metadata: { faceCount: result.faceCount, distance: result.distance },
            });
        }

        return res.status(200).json({
            status: true,
            anomaly: result.anomaly,
            faceCount: result.faceCount,
        });
    } catch (err) {
        console.error('frame upload error:', err.message);
        return res.status(500).json({ status: false, message: 'Failed to process frame' });
    }
});

module.exports = router;