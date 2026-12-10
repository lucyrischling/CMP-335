-- CMP 335 Capstone: College Registration System
-- Run with:  mysql -u root -p < db/schema.sql

DROP DATABASE IF EXISTS college_registration;
CREATE DATABASE college_registration;
USE college_registration;

-- ---------- Student (3.0) ----------
CREATE TABLE student (
  student_id   INT AUTO_INCREMENT PRIMARY KEY,
  last_name    VARCHAR(50)  NOT NULL,          -- required
  first_name   VARCHAR(50)  NOT NULL,          -- required
  email        VARCHAR(100) NULL               -- optional
);

-- ---------- Faculty (3.0) ----------
CREATE TABLE faculty (
  faculty_id   INT AUTO_INCREMENT PRIMARY KEY,
  last_name    VARCHAR(50)  NOT NULL,          -- required
  first_name   VARCHAR(50)  NOT NULL,          -- required
  email        VARCHAR(100) NULL               -- optional
);

-- ---------- Course (3.5) ----------
CREATE TABLE course (
  course_id        INT AUTO_INCREMENT PRIMARY KEY,
  course_number    VARCHAR(20)  NOT NULL,      -- required, e.g. CMP335
  course_name      VARCHAR(100) NULL,
  faculty_id       INT NOT NULL,
  enrollment_limit INT NULL,
  CONSTRAINT fk_course_faculty
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
    ON DELETE RESTRICT                         -- can't delete faculty assigned to a course
    ON UPDATE CASCADE
);

-- ---------- Student/Course Enrollment (4.0) ----------
CREATE TABLE student_course (
  enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  course_id     INT NOT NULL,
  CONSTRAINT uq_student_course UNIQUE (student_id, course_id),   -- no duplicate enrollments
  CONSTRAINT fk_sc_student FOREIGN KEY (student_id) REFERENCES student(student_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_sc_course  FOREIGN KEY (course_id)  REFERENCES course(course_id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- ---------- Sample data ----------
INSERT INTO student (last_name, first_name, email) VALUES
  ('Smith',   'Alice', 'alice.smith@doane.edu'),
  ('Johnson', 'Brian', NULL),
  ('Lee',     'Carmen', 'carmen.lee@doane.edu');

INSERT INTO faculty (last_name, first_name, email) VALUES
  ('Nguyen', 'David', 'david.nguyen@doane.edu'),
  ('Garcia', 'Elena', NULL),
  ('Brown',  'Frank', 'frank.brown@doane.edu');   -- not assigned to a course (can be deleted)

INSERT INTO course (course_number, course_name, faculty_id, enrollment_limit) VALUES
  ('CMP335', 'Full-Stack Development', 1, 25),
  ('CMP210', 'Data Structures',        1, 30),
  ('MTH250', 'Discrete Mathematics',   2, 35);

INSERT INTO student_course (student_id, course_id) VALUES
  (1, 1), (1, 3), (2, 1), (3, 2);
