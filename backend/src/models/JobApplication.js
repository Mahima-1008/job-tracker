import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Interview',
  'Assessment',
  'Offer',
  'Rejected',
  'Withdrawn',
];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Internship',
  'Part-time',
  'Contract',
];

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name must be at most 120 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title must be at most 120 characters'],
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description must be at most 5000 characters'],
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL must be at most 500 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location must be at most 120 characters'],
      default: '',
    },
    employmentType: {
      type: String,
      enum: {
        values: EMPLOYMENT_TYPES,
        message: 'Invalid employment type',
      },
      default: 'Full-time',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [80, 'Salary must be at most 80 characters'],
      default: '',
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status',
      },
      default: 'Applied',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes must be at most 3000 characters'],
      default: '',
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    skillAnalysis: {
      technicalSkills: { type: [String], default: [] },
      softSkills: { type: [String], default: [] },
      requiredExperience: { type: [String], default: [] },
      educationRequirements: { type: [String], default: [] },
      responsibilities: { type: [String], default: [] },
      keywords: { type: [String], default: [] },
      analyzedAt: { type: Date, default: null },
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

jobApplicationSchema.index({ userId: 1, applicationDate: -1 });
jobApplicationSchema.index({ userId: 1, status: 1 });

export const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);
