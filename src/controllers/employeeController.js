const Employee = require('../models/Employee');
const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    const employeeList = employees.map(emp => ({
      employee_id: emp._id,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      position: emp.position,
      salary: emp.salary,
      date_of_joining: emp.date_of_joining,
      department: emp.department,
      profile_picture: emp.profile_picture
    }));
    res.status(200).json(employeeList);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};

exports.createEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: false,
        message: errors.array()[0].msg
      });
    }

    const { first_name, last_name, email, position, salary, date_of_joining, department } = req.body;

    const employeeExists = await Employee.findOne({ email });
    if (employeeExists) {
      return res.status(400).json({
        status: false,
        message: 'Employee with this email already exists'
      });
    }

    let profile_picture = null;
    if (req.file) {
      profile_picture = `/uploads/${req.file.filename}`;
    }

    const employee = await Employee.create({
      first_name,
      last_name,
      email,
      position,
      salary,
      date_of_joining,
      department,
      profile_picture
    });

    res.status(201).json({
      message: 'Employee created successfully.',
      employee_id: employee._id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};

exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.eid);
    
    if (!employee) {
      return res.status(404).json({
        status: false,
        message: 'Employee not found'
      });
    }

    res.status(200).json({
      employee_id: employee._id,
      first_name: employee.first_name,
      last_name: employee.last_name,
      email: employee.email,
      position: employee.position,
      salary: employee.salary,
      date_of_joining: employee.date_of_joining,
      department: employee.department,
      profile_picture: employee.profile_picture
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        status: false,
        message: 'Invalid employee ID'
      });
    }
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: false,
        message: errors.array()[0].msg
      });
    }

    const employee = await Employee.findById(req.params.eid);
    
    if (!employee) {
      return res.status(404).json({
        status: false,
        message: 'Employee not found'
      });
    }

    const updateFields = {};
    const allowedFields = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    if (req.file) {
      if (employee.profile_picture) {
        const oldPath = path.join(__dirname, '../../', employee.profile_picture);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updateFields.profile_picture = `/uploads/${req.file.filename}`;
    }

    await Employee.findByIdAndUpdate(
      req.params.eid,
      { $set: updateFields },
      { new: true }
    );

    res.status(200).json({
      message: 'Employee details updated successfully.'
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        status: false,
        message: 'Invalid employee ID'
      });
    }
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    const eid = req.query.eid;
    
    if (!eid) {
      return res.status(400).json({
        status: false,
        message: 'Employee ID is required'
      });
    }

    const employee = await Employee.findById(eid);
    
    if (!employee) {
      return res.status(404).json({
        status: false,
        message: 'Employee not found'
      });
    }

    if (employee.profile_picture) {
      const picturePath = path.join(__dirname, '../../', employee.profile_picture);
      if (fs.existsSync(picturePath)) {
        fs.unlinkSync(picturePath);
      }
    }

    await Employee.findByIdAndDelete(eid);

    res.status(204).send();
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        status: false,
        message: 'Invalid employee ID'
      });
    }
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};

exports.searchEmployees = async (req, res) => {
  try {
    const { department, position } = req.query;
    
    const query = {};
    
    if (department) {
      query.department = { $regex: department, $options: 'i' };
    }
    
    if (position) {
      query.position = { $regex: position, $options: 'i' };
    }

    const employees = await Employee.find(query);
    const employeeList = employees.map(emp => ({
      employee_id: emp._id,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      position: emp.position,
      salary: emp.salary,
      date_of_joining: emp.date_of_joining,
      department: emp.department,
      profile_picture: emp.profile_picture
    }));
    
    res.status(200).json(employeeList);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};
