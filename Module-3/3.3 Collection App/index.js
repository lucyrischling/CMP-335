// CMP 335 Module 3 Assignment — Collection full-stack application
// The collection: the band's instrument inventory (instruments the school loans out)
//
// Run from this folder with:  npm install   then   npm start
// Back-end (Postman):  http://localhost:3040/api/instruments
// Front-end (browser): http://localhost:3040/

const Joi = require('joi');           // validates what the client sends
const express = require('express');   // web framework for the routes
const path = require('path');         // builds file paths that work on any computer
const app = express();

// lets Express read JSON request bodies into req.body
app.use(express.json());

// serves the web front-end (index.html, styles.css, app.js) from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// the allowed values for condition
const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Needs repair'];

// the collection, kept in memory
// every instrument has: id, instrument, brand, serialNumber, condition, checkedOutTo
// checkedOutTo is "" when the instrument is on the shelf
const instruments = [
    { id: 1, instrument: 'Clarinet', brand: 'Buffet', serialNumber: 'BC-20431', condition: 'Good', checkedOutTo: 'Lucy R.' },
    { id: 2, instrument: 'Alto Saxophone', brand: 'Yamaha', serialNumber: 'YAS-88172', condition: 'Excellent', checkedOutTo: '' },
    { id: 3, instrument: 'Trumpet', brand: 'Bach', serialNumber: 'TR-55310', condition: 'Fair', checkedOutTo: 'Marcus T.' },
    { id: 4, instrument: 'Tuba', brand: 'Jupiter', serialNumber: 'JTU-10077', condition: 'Needs repair', checkedOutTo: '' },
    { id: 5, instrument: 'Flute', brand: 'Pearl', serialNumber: 'PF-66204', condition: 'Good', checkedOutTo: 'Ana G.' },
];

// next id to hand out — a counter keeps ids unique even after a delete
let nextId = instruments.length + 1;

// ---------- REST API endpoints ----------

// READ all — optional filters:  ?available=true  or  ?condition=Good
app.get('/api/instruments', (req, res) => {
    let results = instruments;

    if (req.query.available === 'true') {
        results = results.filter(i => i.checkedOutTo === '');
    } else if (req.query.available === 'false') {
        results = results.filter(i => i.checkedOutTo !== '');
    }

    if (req.query.condition) {
        results = results.filter(i => i.condition.toLowerCase() === req.query.condition.toLowerCase());
    }

    res.send(results);
});

// READ one
app.get('/api/instruments/:id', (req, res) => {
    const item = findInstrument(req.params.id);
    if (!item) return res.status(404).send('The instrument with the given ID was not found.');

    res.send(item);
});

// CREATE
app.post('/api/instruments', (req, res) => {
    const { error, value } = validateInstrument(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    // no two instruments can share a serial number
    if (serialTaken(value.serialNumber)) {
        return res.status(409).send('An instrument with that serial number already exists.');
    }

    const item = { id: nextId++, ...value };
    instruments.push(item);
    res.status(201).send(item);
});

// UPDATE
app.put('/api/instruments/:id', (req, res) => {
    const item = findInstrument(req.params.id);
    if (!item) return res.status(404).send('The instrument with the given ID was not found.');

    const { error, value } = validateInstrument(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    if (serialTaken(value.serialNumber, item.id)) {
        return res.status(409).send('An instrument with that serial number already exists.');
    }

    item.instrument = value.instrument;
    item.brand = value.brand;
    item.serialNumber = value.serialNumber;
    item.condition = value.condition;
    item.checkedOutTo = value.checkedOutTo;
    res.send(item);
});

// DELETE
app.delete('/api/instruments/:id', (req, res) => {
    const item = findInstrument(req.params.id);
    if (!item) return res.status(404).send('The instrument with the given ID was not found.');

    const index = instruments.indexOf(item);
    instruments.splice(index, 1);
    res.send(item);
});

// ---------- helpers ----------

// route params are strings, so turn the id into a number first
function findInstrument(id) {
    return instruments.find(i => i.id === parseInt(id));
}

// true if another instrument already uses this serial number
function serialTaken(serialNumber, ignoreId) {
    return instruments.some(i =>
        i.serialNumber.toLowerCase() === serialNumber.toLowerCase() && i.id !== ignoreId);
}

// rules for an instrument sent by the client
function validateInstrument(item) {
    const schema = Joi.object({
        instrument: Joi.string().trim().min(2).max(40).required(),
        brand: Joi.string().trim().min(2).max(40).required(),
        serialNumber: Joi.string().trim().min(3).max(20).required(),
        condition: Joi.string().valid(...CONDITIONS).required(),
        // empty string means it's on the shelf
        checkedOutTo: Joi.string().trim().max(40).allow('').default(''),
    });
    return schema.validate(item);
}

// PORT environment variable if it's set, otherwise 3040
// (3000 and 3030 are used by the course and to-do services)
const port = process.env.PORT || 3040;
app.listen(port, () => console.log(`Band Instrument Inventory running at http://localhost:${port}`));
