const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: false,
        message: errors.array()[0].msg
      });
    }

    const { username, email, password } = req.body;

    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({
        status: false,
        message: 'User already exists'
      });
    }

    const user = await User.create({
      username,
      email,
      password
    });

    res.status(201).json({
      message: 'User created successfully.',
      user_id: user._id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: false,
        message: errors.array()[0].msg
      });
    }

    const { email, username, password } = req.body;

    const user = await User.findOne({
      $or: [
        { email: email || '' },
        { username: username || '' }
      ]
    });

    if (!user) {
      return res.status(401).json({
        status: false,
        message: 'Invalid Username and password'
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        status: false,
        message: 'Invalid Username and password'
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'defaultsecret',
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Login successful.',
      jwt_token: token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: 'Server error'
    });
  }
};
