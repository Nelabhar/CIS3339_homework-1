const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { clean, requireFields } = require('./helpers');

const router = express.Router();

/** Course IDs are stored upper-case with single spaces, e.g. "CIS 3339". */
function normalizeCourseId(value) {
    return clean(value).replace(/\s+/g, ' ').toUpperCase();
}

async function findCourseOr404(courseId) {
    const course = await Course.findOne({ courseId: normalizeCourseId(courseId) });
    if (!course) throw new HttpError(404, 'Course not found.');
    return course;
}

// GET /api/courses
router.get('/', async (_req, res) => {
    const courses = await Course.find().sort({ courseId: 1 });
    res.json(courses);
});

// GET /api/courses/:courseId
router.get('/:courseId', async (req, res) => {
    res.json(await findCourseOr404(req.params.courseId));
});

// GET /api/courses/:courseId/students — roster for a course.
router.get('/:courseId/students', async (req, res) => {
    const course = await findCourseOr404(req.params.courseId);
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');
    const students = enrollments
        .map((e) => e.student)
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId));
    res.json({ course, students });
});

// POST /api/courses  { courseId, name }
router.post('/', async (req, res) => {
    const body = req.body || {};
    const data = { courseId: normalizeCourseId(body.courseId), name: clean(body.name) };
    requireFields(data, { courseId: 'Course ID', name: 'Course name' });

    if (await Course.exists({ courseId: data.courseId })) {
        throw new HttpError(409, `A course with ID ${data.courseId} already exists.`);
    }

    const course = await Course.create(data);
    res.status(201).json({ message: 'Course added successfully.', course });
});

// DELETE /api/courses/:courseId — also removes the course's enrollments.
router.delete('/:courseId', async (req, res) => {
    const course = await Course.findOne({ courseId: normalizeCourseId(req.params.courseId) });
    if (!course) throw new HttpError(404, 'Course not found or already deleted.');

    const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();

    res.json({ message: 'Course deleted successfully.', course, removedEnrollments: deletedCount });
});

module.exports = { router, normalizeCourseId };
