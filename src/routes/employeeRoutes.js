const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  searchEmployees
} = require('../controllers/employeeController');
const upload = require('../middleware/upload');

const createEmployeeValidation = [
  body('first_name')
    .notEmpty()
    .withMessage('First name is required'),
  body('last_name')
    .notEmpty()
    .withMessage('Last name is required'),
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('position')
    .notEmpty()
    .withMessage('Position is required'),
  body('salary')
    .notEmpty()
    .withMessage('Salary is required')
    .isNumeric()
    .withMessage('Salary must be a number'),
  body('date_of_joining')
    .notEmpty()
    .withMessage('Date of joining is required')
    .isISO8601()
    .withMessage('Please enter a valid date'),
  body('department')
    .notEmpty()
    .withMessage('Department is required')
];

const updateEmployeeValidation = [
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('salary')
    .optional()
    .isNumeric()
    .withMessage('Salary must be a number'),
  body('date_of_joining')
    .optional()
    .isISO8601()
    .withMessage('Please enter a valid date')
];

router.get('/employees/search', searchEmployees);
router.get('/employees', getAllEmployees);
router.post('/employees', upload.single('profile_picture'), createEmployeeValidation, createEmployee);
router.get('/employees/:eid', getEmployeeById);
router.put('/employees/:eid', upload.single('profile_picture'), updateEmployeeValidation, updateEmployee);
router.delete('/employees', deleteEmployee);

module.exports = router;
