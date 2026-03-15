const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();
const { poolPromise } = require('./config/db');

const app = express();
const http = require('http').createServer(app);
const path = require('path');
const io = require('socket.io')(http, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH"]
  }
});
const PORT = process.env.PORT || 5000;

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected');
  
  socket.on('join-project', (projectId) => {
    socket.join(`project-${projectId}`);
    console.log(`User joined project-${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Make io accessible in routes
app.set('io', io);

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/time', require('./routes/timeRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/financials', require('./routes/financialRoutes'));
app.use('/api/files', require('./routes/fileRoutes'));
app.use('/api/requirements', require('./routes/requirementRoutes'));
app.use('/api/sprints', require('./routes/sprintRoutes'));
app.use('/api/devops', require('./routes/devopsRoutes'));

// Basic route to test DB connection
app.get('/api/health', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT 1 as connected');
    res.json({ status: 'OK', database: result.recordset[0].connected === 1 ? 'Connected' : 'Error' });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

http.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
