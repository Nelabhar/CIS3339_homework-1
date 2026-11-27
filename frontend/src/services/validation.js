// Client-side validation that mirrors the server's Mongoose schemas.
// The server remains the source of truth; this gives instant feedback.

export function validateStudent({ name, studentId, phone, zip }) {
    const errors = {};
    if (!name.trim()) errors.name = 'Name is required.';
    else if (name.trim().length > 100) errors.name = 'Name must be at most 100 characters.';

    if (!studentId.trim()) errors.studentId = 'Student ID is required.';
    else if (!/^\d{1,10}$/.test(studentId.trim())) errors.studentId = 'Student ID must contain 1 to 10 digits.';

    if (!phone.trim()) errors.phone = 'Phone number is required.';
    else if (!/^[0-9()+\-.\s]{7,20}$/.test(phone.trim())) errors.phone = 'Enter a valid phone number, e.g. 555-1234.';

    if (!zip.trim()) errors.zip = 'ZIP code is required.';
    else if (!/^\d{5}(-\d{4})?$/.test(zip.trim())) errors.zip = 'ZIP code must be 5 digits, e.g. 77001.';

    return errors;
}

export function validateCourse({ courseId, name }) {
    const errors = {};
    if (!courseId.trim()) errors.courseId = 'Course ID is required.';
    else if (courseId.trim().length > 20) errors.courseId = 'Course ID must be at most 20 characters.';
    else if (!/^[A-Za-z0-9][A-Za-z0-9 -]*$/.test(courseId.trim())) errors.courseId = 'Use letters, digits, spaces, and hyphens only.';

    if (!name.trim()) errors.name = 'Course name is required.';
    else if (name.trim().length > 150) errors.name = 'Course name must be at most 150 characters.';

    return errors;
}
