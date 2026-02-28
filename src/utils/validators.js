import { body, validationResult } from 'express-validator';

// Isay 'export' karna lazmi hai
export const registerValidationRules = () => {
  return [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['patient', 'doctor', 'receptionist', 'admin']).withMessage('Invalid role'),
    body('phone').notEmpty().withMessage('Phone number is required')
  ];
};

export const loginValidationRules = () => {
  return [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').exists().withMessage('Password is required'),
    body('userType').notEmpty().withMessage('User type is required')
  ];
};

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(422).json({
    message: "Validation failed",
    errors: errors.array().map(err => ({ field: err.path, msg: err.msg }))
  });
};