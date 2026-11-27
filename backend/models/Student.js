const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [100, 'Name must be at most 100 characters'],
        },
        studentId: {
            type: String,
            required: [true, 'Student ID is required'],
            trim: true,
            unique: true,
            match: [/^\d{1,10}$/, 'Student ID must contain 1 to 10 digits'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
            match: [/^[0-9()+\-.\s]{7,20}$/, 'Phone number may contain only digits, spaces, and ( ) + - .'],
        },
        zip: {
            type: String,
            required: [true, 'ZIP code is required'],
            trim: true,
            match: [/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4, e.g. 77004-1234)'],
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

studentSchema.index({ name: 1 });

module.exports = mongoose.model('Student', studentSchema);
