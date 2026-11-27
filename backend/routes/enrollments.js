const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { clean, requireFields } = require('./helpers');
const { normalizeCourseId } = require('./courses');

const router = express.Router();

function toDto(enrollment) {
    return {
        id: enrollment._id.toString(),
        student: enrollment.student,
        course: enrollment.course,
        createdAt: enrollment.createdAt,
    };
}

// GET /api/enrollments — all enrollments with student and course details.
router.get('/', async (_req, res) => {
    const enrollments = await Enrollment.find().populate('student').populate('course').sort({ createdAt: -1 });
    res.json(enrollments.filter((e) => e.student && e.course).map(toDto));
});

// POST /api/enrollments  { studentId, courseId }
router.post('/', async (req, res) => {
    const body = req.body || {};
    const data = { studentId: clean(body.studentId), courseId: normalizeCourseId(body.courseId) };
    requireFields(data, { studentId: 'Student', courseId: 'Course' });

    const [student, course] = await Promise.all([
        Student.findOne({ studentId: data.studentId }),
        Course.findOne({ courseId: data.courseId }),
    ]);
    if (!student) throw new HttpError(404, `Student ${data.studentId} does not exist.`);
    if (!course) throw new HttpError(404, `Course ${data.courseId} does not exist.`);

    if (await Enrollment.exists({ student: student._id, course: course._id })) {
        throw new HttpError(409, `${student.name} (${student.studentId}) is already enrolled in ${course.courseId}.`);
    }

    try {
        const enrollment = await Enrollment.create({ student: student._id, course: course._id });
        enrollment.student = student;
        enrollment.course = course;
        res.status(201).json({
            message: `${student.name} enrolled in ${course.courseId} successfully.`,
            enrollment: toDto(enrollment),
        });
    } catch (error) {
        // Two simultaneous requests can both pass the check above; the unique index catches it.
        if (error.code === 11000) {
            throw new HttpError(409, `${student.name} (${student.studentId}) is already enrolled in ${course.courseId}.`);
        }
        throw error;
    }
});

// DELETE /api/enrollments/:id — drop a single enrollment.
router.delete('/:id', async (req, res) => {
    const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
    if (!enrollment) throw new HttpError(404, 'Enrollment not found.');
    res.json({ message: 'Enrollment removed successfully.' });
});

module.exports = router;
