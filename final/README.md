# College Registration System — CMP 335 Full-Stack Capstone

Full-stack web app built with **MySQL, Node.js, Express and JavaScript**.
Covers all four services (Student, Faculty, Course, Student/Course Enrollment) for the **Beyond Exceptional (4.0)** level.

## Project structure

```
college-registration/
├── server.js               # Express app entry point
├── config/db.js            # MySQL connection pool
├── middleware/helpers.js   # ID validation + shared helpers
├── routes/
│   ├── students.js         # Student service      (3.0)
│   ├── faculty.js          # Faculty service      (3.0) + deletion guard (3.5)
│   ├── courses.js          # Course service       (3.5)
│   └── enrollments.js      # Enrollment service   (4.0)
├── public/                 # Front-end (HTML/CSS/JS)
├── db/schema.sql           # Database, tables and sample data
├── scripts/setup-db.js     # Runs schema.sql (npm run setup-db)
├── postman/                # Postman collection for every endpoint
├── api-tests.http          # Ready-made API requests (VS Code REST Client)
└── .env.example            # Copy to .env
```

## Setup (from the VS Code terminal)

All commands are run **inside this `college-registration` folder**:
```bash
cd college-registration
```

1. **Install packages**
   ```bash
   npm install
   ```
2. **Configure**: copy `.env.example` to `.env`, then open `.env` and enter your MySQL password
   ```bash
   cp .env.example .env
   ```
3. **Create the database, tables and sample data** (uses Node, so the `mysql` command isn't needed)
   ```bash
   npm run setup-db
   ```
   ⚠️ This drops and recreates the `college_registration` database, so it also resets the data to the samples.
4. **Run**
   ```bash
   npm start
   ```
   The terminal should show `Connected to MySQL ✔`.
5. Open **http://localhost:3000**

## Testing the API

- **Postman:** Import → `postman/College-Registration-API.postman_collection.json`
- **VS Code REST Client extension:** open `api-tests.http` and click "Send Request"

`.env` and `node_modules/` are in `.gitignore`, so your password and installed packages never get pushed to GitHub.

## REST API endpoints

| Service | Method | Endpoint | Description |
|---|---|---|---|
| Student | GET | `/api/students` | Read all |
| | GET | `/api/students/:id` | Read one |
| | POST | `/api/students` | Create |
| | PUT | `/api/students/:id` | Update |
| | DELETE | `/api/students/:id` | Delete |
| Faculty | GET | `/api/faculty` | Read all |
| | GET | `/api/faculty/:id` | Read one |
| | POST | `/api/faculty` | Create |
| | PUT | `/api/faculty/:id` | Update |
| | DELETE | `/api/faculty/:id` | Delete (blocked with 409 if assigned to a course) |
| Course | GET | `/api/courses` | Read all |
| | GET | `/api/courses/faculty/:id` | Faculty schedule (courses + faculty name) |
| | GET | `/api/courses/:id` | Read one |
| | POST | `/api/courses` | Create |
| | PUT | `/api/courses/:id` | Update |
| | DELETE | `/api/courses/:id` | Delete |
| Enrollment | GET | `/api/enrollments` | Read all |
| | GET | `/api/enrollments/student/:id` | Student course schedule |
| | GET | `/api/enrollments/course/:id` | Course roster |
| | GET | `/api/enrollments/:id` | Read one |
| | POST | `/api/enrollments` | Create (`student_id`, `course_id`) |
| | PUT | `/api/enrollments/:id` | Update |
| | DELETE | `/api/enrollments/:id` | Delete |

## How the rubric is met

- **ID validation** — `validateIdExists()` in `middleware/helpers.js` runs before every read-one, update and delete; returns 400 for a bad ID and 404 if no record exists.
- **Required fields** — enforced in both the database (`NOT NULL`) and the API (400 error). Email is optional (`NULL` allowed).
- **Course → faculty** — `FOREIGN KEY` in MySQL, and the API checks the faculty exists before insert/update.
- **Faculty deletion guard** — `DELETE /api/faculty/:id` checks the `course` table first and returns **409** with the list of courses if assigned.
- **Enrollment integrity** — foreign keys to `student` and `course`, `UNIQUE (student_id, course_id)`, plus API checks that return 400/409 with clear messages. Enrollment limit is also enforced.

## Status codes

`200` OK · `201` Created · `400` Bad input · `404` Not found · `409` Conflict (duplicate, in use, course full) · `500` Server/DB error
