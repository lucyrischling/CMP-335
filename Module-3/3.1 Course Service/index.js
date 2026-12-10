// CMP 335 Module 3.1 — Course back-end service (Express tutorial)
// Run from this folder with:  npm install   then   npm start
// Test it with Postman (import course-service.postman_collection.json)

const Joi = require('joi');           // validates what the client sends
const express = require('express');   // web framework for the routes
const app = express();

// lets Express read JSON request bodies into req.body
app.use(express.json());

// the "database" — just an array kept in memory
// the tutorial starts with 3 courses; I added more data items (ids 4-6)
const courses = [
    { id: 1, name: 'course1' },
    { id: 2, name: 'course2' },
    { id: 3, name: 'course3' },
    { id: 4, name: 'Full Stack Development' },
    { id: 5, name: 'Music Theory' },
    { id: 6, name: 'Marching Band' },
];

// next id to hand out — a counter keeps ids unique even after a delete
let nextId = courses.length + 1;

// ---------- routes ----------

// home route, just to check the server is running
app.get('/', (req, res) => {
    res.send('Course service is running. Try GET /api/courses');
});

// GET all courses
app.get('/api/courses', (req, res) => {
    res.send(courses);
});

// GET one course by id
app.get('/api/courses/:id', (req, res) => {
    const course = findCourse(req.params.id);
    if (!course) return res.status(404).send('The course with the given ID was not found.');

    res.send(course);
});

// POST — create a new course
app.post('/api/courses', (req, res) => {
    const { error } = validateCourse(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    const course = {
        id: nextId++,
        name: req.body.name,
    };
    courses.push(course);
    res.status(201).send(course);
});

// PUT — update a course
app.put('/api/courses/:id', (req, res) => {
    // look up the course, 404 if it doesn't exist
    const course = findCourse(req.params.id);
    if (!course) return res.status(404).send('The course with the given ID was not found.');

    // validate, 400 if the body is bad
    const { error } = validateCourse(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    // update and send back the updated course
    course.name = req.body.name;
    res.send(course);
});

// DELETE — remove a course
app.delete('/api/courses/:id', (req, res) => {
    const course = findCourse(req.params.id);
    if (!course) return res.status(404).send('The course with the given ID was not found.');

    const index = courses.indexOf(course);
    courses.splice(index, 1);
    res.send(course);
});

// ---------- helpers ----------

// route params are strings, so turn the id into a number first
function findCourse(id) {
    return courses.find(c => c.id === parseInt(id));
}

// a course needs a name that is at least 3 characters
function validateCourse(course) {
    const schema = Joi.object({
        name: Joi.string().min(3).required(),
    });
    return schema.validate(course);
}

// PORT environment variable if it's set, otherwise 3000
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));
