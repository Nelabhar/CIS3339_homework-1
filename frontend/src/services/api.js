// Thin wrapper around fetch for the Express REST API.
// Errors are thrown as ApiError with the server's message so views can show it.

export class ApiError extends Error {
    constructor(message, status, details) {
        super(message);
        this.status = status;
        this.details = details;
    }
}

async function request(method, url, body) {
    let response;
    try {
        response = await fetch(`/api${url}`, {
            method,
            headers: body ? { 'Content-Type': 'application/json' } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError('Cannot reach the server. Make sure the backend is running.', 0);
    }

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json().catch(() => null) : null;

    if (!response.ok) {
        throw new ApiError(data?.error || `Request failed (HTTP ${response.status}).`, response.status, data?.details);
    }
    return data;
}

const enc = encodeURIComponent;

export const api = {
    // Students
    getStudents: (search = '') => request('GET', search ? `/students?search=${enc(search)}` : '/students'),
    addStudent: (student) => request('POST', '/students', student),
    deleteStudent: (studentId) => request('DELETE', `/students/${enc(studentId)}`),

    // Courses
    getCourses: () => request('GET', '/courses'),
    addCourse: (course) => request('POST', '/courses', course),
    deleteCourse: (courseId) => request('DELETE', `/courses/${enc(courseId)}`),
    getCourseRoster: (courseId) => request('GET', `/courses/${enc(courseId)}/students`),

    // Enrollments
    enroll: (studentId, courseId) => request('POST', '/enrollments', { studentId, courseId }),
};
