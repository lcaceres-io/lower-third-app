const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/overlay', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'overlay.html'));
});

app.get('/control', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'control.html'));
});

app.get('/', (req, res) => {
  res.redirect('/control');
});

app.get('/health', (req, res) => res.send('ok'));

let state = {
  text: '',
  visible: false
};

io.on('connection', (socket) => {
  // Sync whoever just connected (overlay or control) with current state
  socket.emit('state', state);

  socket.on('show', (payload) => {
    state = {
      text: String(payload && payload.text ? payload.text : '').slice(0, 120),
      visible: true
    };
    io.emit('state', state);
  });

  socket.on('hide', () => {
    state = { ...state, visible: false };
    io.emit('state', state);
  });
});

server.listen(PORT, () => {
  console.log(`Lower third server listening on port ${PORT}`);
});
