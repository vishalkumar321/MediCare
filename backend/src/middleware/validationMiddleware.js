import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg })),
    });
  }
  next();
};

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters')
    .matches(/^[A-Za-z\s]+$/).withMessage('Name can only contain letters and spaces'),
  body('email').trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Must contain at least one number')
    .matches(/[@$!%*?&]/).withMessage('Must contain at least one special character (@$!%*?&)'),
  body('phone').optional({ checkFalsy: true }).matches(/^[0-9]{10}$/).withMessage('Valid 10-digit mobile number required'),
  validate
];

export const familyValidator = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('relation').isIn(['SELF', 'SPOUSE', 'PARENT', 'CHILD', 'SIBLING', 'OTHER']).withMessage('Invalid relation type'),
  body('dateOfBirth').optional({ checkFalsy: true }).isISO8601().withMessage('Valid date required')
    .custom((val) => {
      if (new Date(val) > new Date()) throw new Error('Date of birth cannot be in the future');
      return true;
    }),
  body('bloodGroup').optional({ checkFalsy: true })
    .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Invalid blood group'),
  validate
];

export const recordValidator = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('recordType').isIn(['PRESCRIPTION', 'LAB_REPORT', 'SCAN', 'VACCINATION', 'DISCHARGE_SUMMARY', 'OTHER']).withMessage('Invalid record type'),
  body('recordDate').notEmpty().withMessage('Record date is required').isISO8601().withMessage('Valid date required')
    .custom((val) => {
      if (new Date(val) > new Date()) throw new Error('Record date cannot be in the future');
      return true;
    }),
  body('doctorName').optional({ checkFalsy: true }).isLength({ max: 100 }).withMessage('Max 100 characters allowed'),
  body('hospitalName').optional({ checkFalsy: true }).isLength({ max: 100 }).withMessage('Max 100 characters allowed'),
  body('notes').optional({ checkFalsy: true }).isLength({ max: 500 }).withMessage('Max 500 characters allowed'),
  // Validation for file upload size is done in multer config, type in uploadMiddleware
  validate
];

export const medicationValidator = [
  body('medicineName').trim().notEmpty().withMessage('Medicine name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('dosage').optional({ checkFalsy: true }).isLength({ max: 50 }).withMessage('Max 50 characters allowed'),
  body('frequency').isIn(['ONCE_DAILY', 'TWICE_DAILY', 'THRICE_DAILY', 'FOUR_TIMES_DAILY', 'AS_NEEDED', 'WEEKLY', 'MONTHLY']).withMessage('Invalid frequency'),
  body('startDate').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Valid start date required'),
  body('endDate').optional({ checkFalsy: true }).isISO8601().withMessage('Valid end date required')
    .custom((val, { req }) => {
      if (new Date(val) <= new Date(req.body.startDate)) throw new Error('End date must be after start date');
      return true;
    }),
  body('reminderTimes').optional().isArray().withMessage('Reminder times must be an array'),
  body('reminderTimes.*').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid HH:mm format required'),
  validate
];

export const shareTokenValidator = [
  body('expiresIn').isInt({ allow_leading_zeroes: false }).custom((val) => {
    if (![6, 12, 24, 48].includes(parseInt(val))) throw new Error('Expires in must be 6, 12, 24, or 48 hours');
    return true;
  }),
  body('maxAccessCount').isInt({ min: 1, max: 10 }).withMessage('Must be integer between 1 and 10'),
  validate
];
