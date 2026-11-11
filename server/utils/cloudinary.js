const multer = require('multer');
const path = require('path');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];

// Memory storage for stream upload
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const mime = (file.mimetype || '').toLowerCase();

        if (ALLOWED_MIME_TYPES.includes(mime) && ALLOWED_EXTENSIONS.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only JPEG, PNG, WEBP, GIF, and SVG images are permitted.'), false);
        }
    },
});

const uploadToCloudinary = (fileBuffer, folder = 'portfolio') => {
    return new Promise((resolve, reject) => {
        if (!process.env.CLOUDINARY_CLOUD_NAME) {
            return reject(new Error('Cloudinary is not configured yet in .env'));
        }

        // SVG security inspection: block embedded script execution payloads
        const bufferHeader = fileBuffer.toString('utf8', 0, Math.min(fileBuffer.length, 4096)).toLowerCase();
        if (
            bufferHeader.includes('<svg') &&
            (bufferHeader.includes('<script') ||
                bufferHeader.includes('javascript:') ||
                bufferHeader.includes('onload=') ||
                bufferHeader.includes('onerror='))
        ) {
            return reject(new Error('Uploaded SVG contains disallowed executable script content.'));
        }

        const uploadStream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        uploadStream.end(fileBuffer);
    });
};

module.exports = { upload, uploadToCloudinary };
