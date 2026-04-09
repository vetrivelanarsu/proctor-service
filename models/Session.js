const mongoose = require('mongoose');

const anomalySchema = new mongoose.Schema({
    type:       { type: String, required: true },
    source:     { type: String, enum: ['CLIENT', 'SERVER'], default: 'CLIENT' },
    severity:   { type: String, enum: ['WARNING', 'CRITICAL'] },
    deduction:  { type: Number },
    scoreBefore:{ type: Number },
    scoreAfter: { type: Number },
    metadata:   { type: Object, default: {} },
    timestamp:  { type: Date, default: Date.now },
});

const sessionSchema = new mongoose.Schema({
    sessionId:          { type: String, required: true, unique: true },
    candidateId:        { type: String, required: true },
    loginId:            { type: String, required: true },
    orgId:              { type: String },
    courseId:           { type: String },
    elementId:          { type: String },
    proctorEventName:   { type: String },
    status:             { type: String, enum: ['CREATED', 'ACTIVE', 'DONE'], default: 'CREATED' },
    creditScore:        { type: Number, default: 100 },
    faceDescriptor:     { type: [Number], default: null },
    referencePhotoPath: { type: String, default: null },
    anomalies:          { type: [anomalySchema], default: [] },
    startTime:          { type: Date, default: Date.now },
    endTime:            { type: Date, default: null },
    deviceInfo:         { type: Object, default: {} },
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);