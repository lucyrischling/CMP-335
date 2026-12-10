// Node.js tutorial — my own module
// Logger extends EventEmitter so it can raise an event every time it logs something

const EventEmitter = require('events');

class Logger extends EventEmitter {
    log(message) {
        // pretend we send the message to a logging service
        console.log(message);

        // raise an event so anyone listening knows a message was logged
        this.emit('messageLogged', { id: Date.now(), message: message });
    }
}

// export the class so app.js can require it
module.exports = Logger;
