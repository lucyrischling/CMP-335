// CMP 335 Module 3.2 — To-do back-end service
// Run from this folder with:  npm install   then   npm start
// Test it with Postman (import todo-service.postman_collection.json)

const Joi = require('joi');           // validates what the client sends
const express = require('express');   // web framework for the routes
const app = express();

// lets Express read JSON request bodies into req.body
app.use(express.json());

// the "database" — an array kept in memory
// every to-do has: id, description, dueDate (YYYY-MM-DD), completed (true/false)
const todos = [
    { id: 1, description: 'Finish 3.2 To-do service', dueDate: '2026-10-14', completed: false },
    { id: 2, description: 'Practice the halftime show music', dueDate: '2026-10-09', completed: true },
    { id: 3, description: 'Buy a new box of reeds', dueDate: '2026-10-12', completed: false },
    { id: 4, description: 'Study for the Full Stack quiz', dueDate: '2026-10-16', completed: false },
];

// next id to hand out — a counter keeps ids unique even after a delete
let nextId = todos.length + 1;

// ---------- routes ----------

// home route, just to check the server is running
app.get('/', (req, res) => {
    res.send('To-do service is running. Try GET /api/todos');
});

// GET all to-dos
// optional filter:  /api/todos?completed=true  or  /api/todos?completed=false
app.get('/api/todos', (req, res) => {
    const { completed } = req.query;

    if (completed === 'true' || completed === 'false') {
        const wanted = completed === 'true';
        return res.send(todos.filter(t => t.completed === wanted));
    }

    res.send(todos);
});

// GET one to-do by id
app.get('/api/todos/:id', (req, res) => {
    const todo = findTodo(req.params.id);
    if (!todo) return res.status(404).send('The to-do with the given ID was not found.');

    res.send(todo);
});

// POST — create a new to-do (the server picks the id)
app.post('/api/todos', (req, res) => {
    const { error, value } = validateTodo(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    const todo = {
        id: nextId++,
        description: value.description,
        dueDate: value.dueDate,
        completed: value.completed,   // false if it wasn't sent
    };
    todos.push(todo);
    res.status(201).send(todo);
});

// PUT — replace a to-do's description, due date and completed status
app.put('/api/todos/:id', (req, res) => {
    const todo = findTodo(req.params.id);
    if (!todo) return res.status(404).send('The to-do with the given ID was not found.');

    const { error, value } = validateTodo(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    todo.description = value.description;
    todo.dueDate = value.dueDate;
    todo.completed = value.completed;
    res.send(todo);
});

// PATCH — shortcut to check off (or un-check) a to-do
// body: { "completed": true }
app.patch('/api/todos/:id', (req, res) => {
    const todo = findTodo(req.params.id);
    if (!todo) return res.status(404).send('The to-do with the given ID was not found.');

    const schema = Joi.object({
        completed: Joi.boolean().required(),
    });
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    todo.completed = value.completed;
    res.send(todo);
});

// DELETE — remove a to-do and send back what was removed
app.delete('/api/todos/:id', (req, res) => {
    const todo = findTodo(req.params.id);
    if (!todo) return res.status(404).send('The to-do with the given ID was not found.');

    const index = todos.indexOf(todo);
    todos.splice(index, 1);
    res.send(todo);
});

// ---------- helpers ----------

// route params are strings, so turn the id into a number first
function findTodo(id) {
    return todos.find(t => t.id === parseInt(id));
}

// rules for a to-do sent by the client
function validateTodo(todo) {
    const schema = Joi.object({
        description: Joi.string().min(3).required(),
        // .iso() wants a date like 2026-10-14, .raw() keeps it as that string
        dueDate: Joi.date().iso().required().raw(),
        // completed is optional and starts out false
        completed: Joi.boolean().default(false),
    });
    return schema.validate(todo);
}

// PORT environment variable if it's set, otherwise 3030
// (different from the course service's 3000 so both can run at once)
const port = process.env.PORT || 3030;
app.listen(port, () => console.log(`Listening on port ${port}...`));
