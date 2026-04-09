const faceapi = require('@vladmandic/face-api');
const canvas = require('canvas');
const path = require('path');

const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

let modelsLoaded = false;

const loadModels = async () => {
    if (modelsLoaded) return;
    const modelsPath = path.join(__dirname, '../models');
    await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelsPath);
    await faceapi.nets.faceLandmark68Net.loadFromDisk(modelsPath);
    await faceapi.nets.faceRecognitionNet.loadFromDisk(modelsPath);
    modelsLoaded = true;
    console.log('face-api models loaded');
};

const extractDescriptor = async (imagePath) => {
    const img = await canvas.loadImage(imagePath);
    const detection = await faceapi
        .detectSingleFace(img)
        .withFaceLandmarks()
        .withFaceDescriptor();
    console.log(detection ? 'face detected in reference photo' : 'no face detected in reference photo', detection);
    if (!detection) return null;
    return Array.from(detection.descriptor);
};

const compareFaces = async (imagePath, storedDescriptor) => {
    const img = await canvas.loadImage(imagePath);
    const detections = await faceapi
        .detectAllFaces(img)
        .withFaceLandmarks()
        .withFaceDescriptors();
    console.log(detections.length, 'faces detected in frame');
    if (detections.length === 0) {
        return { anomaly: 'NO_FACE', faceCount: 0, distance: null };
    }
    if (detections.length > 1) {
        return { anomaly: 'MULTI_FACE', faceCount: detections.length, distance: null };
    }

    const distance = faceapi.euclideanDistance(
        detections[0].descriptor,
        new Float32Array(storedDescriptor)
    );

    if (distance > 0.6) {
        return { anomaly: 'IDENTITY_MISMATCH', faceCount: 1, distance };
    }

    return { anomaly: null, faceCount: 1, distance };
};

module.exports = { loadModels, extractDescriptor, compareFaces };