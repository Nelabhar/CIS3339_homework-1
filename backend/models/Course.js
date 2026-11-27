const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
    {
        courseId: {
            type: String,
            required: [true, 'Course ID is required'],
            trim: true,
            uppercase: true,
            unique: true,
            maxlength: [20, 'Course ID must be at most 20 characters'],
            match: [/^[A-Za-z0-9][A-Za-z0-9 -]*$/, 'Course ID may contain only letters, digits, spaces, and hyphens'],
        },
        name: {
            type: String,
            required: [true, 'Course name is required'],
            trim: true,
            maxlength: [150, 'Course name must be at most 150 characters'],
        },
    },
    {
        timestamps: true,
        toJSON: {
            versionKey: false,
            transform: (_doc, ret) => {
                ret.id = ret._id.toString();
                delete ret._id;
                return ret;
            },
        },
    }
);

module.exports = mongoose.model('Course', courseSchema);
