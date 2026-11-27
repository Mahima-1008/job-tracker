import mongoose from 'mongoose';

export const INTERVIEW_TYPES = [
  'Phone',
  'Technical',
  'HR',
  'Assessment',
  'Final',
  'Other',
];

const interviewSchema = new mongoose.Schema(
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
      required: [true, 'Associated application is required'],
      index: true,
    },
    interviewTitle: {
      type: String,
      required: [true, 'Interview title is required'],
      trim: true,
      maxlength: [140, 'Interview title must be at most 140 characters'],
    },
    interviewType: {
      type: String,
      enum: {
        values: INTERVIEW_TYPES,
        message: 'Invalid interview type',
      },
      required: [true, 'Interview type is required'],
      index: true,
    },
    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:MM format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:MM format'],
    },
    meetingLink: {
      type: String,
      trim: true,
      maxlength: [500, 'Meeting link must be at most 500 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [160, 'Location must be at most 160 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes must be at most 3000 characters'],
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

interviewSchema.index({ userId: 1, interviewDate: 1, startTime: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);
