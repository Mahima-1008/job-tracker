import mongoose from 'mongoose';

export const NOTE_CATEGORIES = [
  'Company Research',
  'Technical Questions',
  'HR Questions',
  'Interview Experience',
  'General Notes',
];

const interviewNoteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      maxlength: [160, 'Title must be at most 160 characters'],
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: [20000, 'Content must be at most 20000 characters'],
    },
    category: {
      type: String,
      enum: {
        values: NOTE_CATEGORIES,
        message: 'Invalid note category',
      },
      default: 'General Notes',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

interviewNoteSchema.index({ userId: 1, updatedAt: -1 });
interviewNoteSchema.index({ userId: 1, category: 1 });

export const InterviewNote = mongoose.model('InterviewNote', interviewNoteSchema);
