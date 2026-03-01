const multer = require('multer');
const { cloudinary } = require('../config/cloudinary');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Unsupported file type'));
    }
    return cb(null, true);
  },
});

const uploadBufferToCloudinary = async (buffer, folder, resourceType = 'image') => {
  if (!cloudinary.config().cloud_name) {
    return { secure_url: null };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: resourceType }, (error, result) => {
      if (error) return reject(error instanceof Error ? error : new Error(String(error)));
      return resolve(result);
    });
    stream.end(buffer);
  });
};

module.exports = { upload, uploadBufferToCloudinary };
