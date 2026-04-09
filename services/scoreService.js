const Session = require('../models/Session');

const DEDUCTION_TABLE = {
    TAB_SWITCH:        { deduction: 5,  severity: 'WARNING'  },
    WINDOW_BLUR:       { deduction: 3,  severity: 'WARNING'  },
    MIC_MUTED:         { deduction: 5,  severity: 'WARNING'  },
    SCREEN_SHARE_LOST: { deduction: 10, severity: 'WARNING'  },
    LOOKING_AWAY:      { deduction: 3,  severity: 'WARNING'  },
    NO_FACE:           { deduction: 10, severity: 'WARNING'  },
    MULTI_FACE:        { deduction: 15, severity: 'CRITICAL' },
    IDENTITY_MISMATCH: { deduction: 20, severity: 'CRITICAL' },
};

const processAnomaly = async ({ sessionId, type, source = 'CLIENT', metadata = {} }) => {
    const rule = DEDUCTION_TABLE[type];
    if (!rule) throw new Error(`Unknown anomaly type: ${type}`);

    const session = await Session.findOne({ sessionId });
    if (!session) throw new Error(`Session not found: ${sessionId}`);

    const newScore = Math.max(0, session.creditScore - rule.deduction);

    session.creditScore = newScore;
    session.anomalies.push({
        type,
        source,
        severity:    rule.severity,
        deduction:   rule.deduction,
        scoreBefore: session.creditScore + rule.deduction,
        scoreAfter:  newScore,
        metadata,
        timestamp:   new Date(),
    });

    await session.save();

    return {
        type,
        severity:    rule.severity,
        deduction:   rule.deduction,
        creditScore: newScore,
    };
};

module.exports = { processAnomaly, DEDUCTION_TABLE };