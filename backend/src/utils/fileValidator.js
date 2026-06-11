const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

/**
 * Validates file MIME type and size
 * @param {Express.Multer.File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateFile = (file) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return {
      valid: false,
      error: 'Invalid file type. Only PDF, JPG, and PNG files are allowed.',
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'File size exceeds 5MB limit.',
    };
  }

  return { valid: true };
};

/**
 * Converts a Multer file buffer to Base64 string
 * @param {Express.Multer.File} file
 * @returns {{ fileData: string, fileName: string, fileType: string, fileSize: number }}
 */
export const fileToBase64 = (file) => {
  return {
    fileData: file.buffer.toString('base64'),
    fileName: file.originalname,
    fileType: file.mimetype,
    fileSize: file.size,
  };
};
