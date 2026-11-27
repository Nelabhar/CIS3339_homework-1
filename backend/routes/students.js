const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { clean, escapeRegex, requireFields } = require('./helpers');

const router = express.Router();

// GET /api/students?search=term
// Lists all students, or those whose name contains the term or whose ID matches it.
router.get('/', async (req, res) => {
    const search = clean(req.query.search);
    const filter = search
        ? { $or: [{ name: { $regex: escapeRegex(search), $options: 'i' } }, { studentId: search }] }
        : {};
    const students = await Student.find(filter).sort({ name: 1, studentId: 1 });
    res.json(students);
});

// GET /api/students/:studentId
router.get('/:studentId', async (req, res) => {
    const student = await Student.findOne({ studentId: clean(req.params.studentId) });
    if (!student) throw new HttpError(404, 'Student not found.');
    res.json(student);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
    const body = req.body || {};
    const data = {
        name: clean(body.name),
        studentId: clean(body.studentId ?? body.id),
        phone: clean(body.phone),
        zip: clean(body.zip),
    };
    requireFields(data, { name: 'Name', studentId: 'Student ID', phone: 'Phone', zip: 'ZIP code' });

    if (await Student.exists({ studentId: data.studentId })) {
        throw new HttpError(409, `A student with ID ${data.studentId} already exists.`);
    }

    const student = await Student.create(data);
    res.status(201).json({ message: 'Student added successfully.', student });
});

// DELETE /api/students/:studentId — also removes the student's enrollments.
router.delete('/:studentId', async (req, res) => {
    const student = await Student.findOne({ studentId: clean(req.params.studentId) });
    if (!student) throw new HttpError(404, 'Student not found or already deleted.');

    const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();

    res.json({ message: 'Student deleted successfully.', student, removedEnrollments: deletedCount });
});

module.exports = router;
