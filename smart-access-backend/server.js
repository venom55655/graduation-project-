require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

// SQL Server configuration (lazy connection on first query)
console.log('SQL Server mode enabled');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - Content-Type: ${req.get('Content-Type') || 'none'}, body length: ${req.headers['content-length'] || 0}`);
  next();
});

app.use(express.json());

// Socket.io
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.join('logs'); // Room for logs/alerts

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Export io for services
global.io = io;

// Reusable getIO function for services
module.exports.getIO = () => io;

// Load socket handlers (registers connection listeners, emits)
try {
  require('./sockets/socket');
  console.log('Loaded sockets/socket.js');
} catch (e) {
  console.error('Failed to load sockets/socket.js', e);
}

// Test Route
app.get("/", (req, res) => {
  res.send("Smart Access Backend w/ Socket.io (SQL Server mode)");
});

// API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/logs', require('./routes/log.routes'));
app.use('/api/alerts', require('./routes/alert.routes'));
app.use('/api/ai', require('./routes/ai.routes'));
app.use('/api/analytics', require('./routes/analytics.routes'));
app.use('/api/access-event', require('./routes/accessEvent.routes'));
// Members & People (mock persistence)
app.use('/api/members', require('./routes/members.routes'));
app.use('/api/people', require('./routes/people.routes'));
// History (audit log)
app.use('/api/history', require('./routes/history.routes'));


// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server + Socket.io on port ${PORT} (SQL Server mode)`);
});
