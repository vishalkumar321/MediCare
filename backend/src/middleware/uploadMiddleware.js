import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.');
    err.status = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

export const uploadSingle = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        const sizeErr = new Error('File size exceeds 5MB limit.');
        sizeErr.status = 413;
        return next(sizeErr);
      }
      return next(new Error(`Upload error: ${err.message}`));
    } else if (err) {
      return next(err);
    }

    if (req.file) {
      // Magic bytes check
      const type = await fileTypeFromBuffer(req.file.buffer);
      if (!type || !ALLOWED_MIME_TYPES.includes(type.mime)) {
        const typeErr = new Error('File content does not match allowed types (fake extension).');
        typeErr.status = 400;
        return next(typeErr);
      }
      if (type.mime !== req.file.mimetype) {
        const matchErr = new Error('File extension does not match actual content.');
        matchErr.status = 400;
        return next(matchErr);
      }

      // Sanitize file name
      req.file.originalname = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    }
    
    next();
  });
};

export default upload;
