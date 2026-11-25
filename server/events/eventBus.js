const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}

const eventBus = new AppEventEmitter();
eventBus.setMaxListeners(50);

module.exports = eventBus;
