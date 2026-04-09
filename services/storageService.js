const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const sessionId = req.body.sessionId || 'unknown';
        const dir = path.join(__dirname, `../frames/${sessionId}`);
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}.jpg`);
    },
});

const upload = multer({ storage });

module.exports = { upload };