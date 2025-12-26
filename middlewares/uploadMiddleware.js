const multer = require('multer');
const { put } = require('@vercel/blob');
const path = require('path');
const fs = require('fs');

// Check if running in Vercel (serverless) or local development
const isVercel = process.env.VERCEL === '1';

// ===========================================
// LOCAL DEVELOPMENT STORAGE (multer diskStorage)
// ===========================================
const uploadsDir = path.join(__dirname, '../uploads');
if (!isVercel && !fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const localStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// ===========================================
// VERCEL BLOB STORAGE (memory storage + upload)
// ===========================================
const memoryStorage = multer.memoryStorage();

// File filter (works for both)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    }
    cb(new Error('Hanya file gambar yang diperbolehkan (jpeg, jpg, png, gif, webp)'));
};

// Create multer instance based on environment
const upload = multer({
    storage: isVercel ? memoryStorage : localStorage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    },
    fileFilter
});

// Helper function to upload to Vercel Blob
const uploadToBlob = async (file) => {
    if (!file) return null;

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = uniqueSuffix + path.extname(file.originalname);

    const blob = await put(filename, file.buffer, {
        access: 'public',
        contentType: file.mimetype
    });

    return blob.url;
};

// Helper function to get file URL (works for both environments)
const getFileUrl = async (req) => {
    if (!req.file) return null;

    if (isVercel) {
        // Upload to Vercel Blob and return URL
        return await uploadToBlob(req.file);
    } else {
        // Return local filename for development
        return req.file.filename;
    }
};

module.exports = upload;
module.exports.uploadToBlob = uploadToBlob;
module.exports.getFileUrl = getFileUrl;
module.exports.isVercel = isVercel;
