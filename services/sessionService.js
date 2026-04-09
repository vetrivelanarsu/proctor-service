const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Session = require('../models/Session');

const createSession = async ({ courseId, elementId, orgId, loginId, proctorEventName }) => {
    const sessionId = uuidv4();

    const payload = {
        sessionId,
        candidateId: `${loginId}-${courseId}-${elementId}`,
        orgId,
        courseId,
        elementId,
        proctorEventName,
    };

    const sessionToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '2h' });

    await Session.create({
        sessionId,
        candidateId: `${loginId}-${courseId}-${elementId}`,
        loginId,
        orgId:              String(orgId),
        courseId:           String(courseId),
        elementId:          String(elementId),
        proctorEventName,
        status:             'CREATED',
        creditScore:        100,
    });

    return { sessionToken, sessionId };
};

module.exports = { createSession };