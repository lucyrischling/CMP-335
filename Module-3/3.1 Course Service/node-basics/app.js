// Node.js tutorial — trying out Node's built-in modules
// Run from the 3.1 Course Service folder with:  npm run basics
// (Press Ctrl + C to stop the server at the end)

const path = require('path');
const os = require('os');
const fs = require('fs');
const http = require('http');
const Logger = require('./logger');

// ---------- module wrapper: every file gets these for free ----------
console.log('This file:', __filename);
console.log('This folder:', __dirname);

// ---------- path module ----------
const pathInfo = path.parse(__filename);
console.log('Path parts:', pathInfo);

// ---------- os module ----------
console.log(`Total memory: ${os.totalmem()}`);
console.log(`Free memory: ${os.freemem()}`);

// ---------- fs module (async version, with a callback) ----------
fs.readdir(__dirname, (err, files) => {
    if (err) console.log('Error', err);
    else console.log('Files in this folder:', files);
});

// ---------- events: my own Logger module ----------
const logger = new Logger();

// register the listener BEFORE the event is raised
logger.on('messageLogged', (arg) => {
    console.log('Listener called', arg);
});

logger.log('Hello from my logger module!');

// ---------- http module: a tiny server with two routes ----------
const server = http.createServer((req, res) => {
    if (req.url === '/') {
        res.write('Hello World');
        res.end();
    }

    if (req.url === '/api/courses') {
        res.write(JSON.stringify([1, 2, 3]));
        res.end();
    }
});

server.listen(3001);
console.log('Basic http server listening on port 3001...');
