require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { limiter } = require('./middleware/rateLimit');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(limiter);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to COMP 3123 Assignment API',
    endpoints: {
      user: {
        signup: 'POST /api/v1/user/signup',
        login: 'POST /api/v1/user/login'
      },
      employee: {
        list: 'GET /api/v1/emp/employees',
        create: 'POST /api/v1/emp/employees',
        getById: 'GET /api/v1/emp/employees/:eid',
        update: 'PUT /api/v1/emp/employees/:eid',
        delete: 'DELETE /api/v1/emp/employees?eid=xxx',
        search: 'GET /api/v1/emp/employees/search?department=xxx&position=xxx'
      }
    }
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: false,
    message: err.message || 'Something went wrong!'
  });
});

app.use((req, res) => {
  res.status(404).json({
    status: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
