import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const make = (name, fields, index) => {
  const s = new Schema(fields, { timestamps: true });
  if (index) s.index(index, { unique: true });
  return model(name, s);
};
const ROUNDS = ['oa', 'technical', 'hr'];

export const User = make('User', {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
});
export const Company = make('Company', {
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  hiringProcess: [{ round: { type: String, enum: ROUNDS }, title: String, details: String }],
  guide: String,
});
export const Question = make('Question', {
  key: { type: String, required: true, unique: true },
  kind: { type: String, enum: ['coding', 'cs', 'hr'], default: 'coding' },
  title: { type: String, required: true },
  url: String, difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
  topics: [String], subject: { type: String, enum: ['OS', 'DBMS', 'OOP', 'CN', 'SQL'] }, answer: String,
});
export const CompanyQuestion = make('CompanyQuestion', {
  company: ref('Company'), question: ref('Question'),
  rounds: [{ type: String, enum: ROUNDS }], windows: [String],
  frequency: Number, curated: Boolean, askedYears: [Number],
}, { company: 1, question: 1 });
export const Resource = make('Resource', {
  company: ref('Company'), type: { type: String, enum: ['experience', 'guide'] },
  title: String, body: String, year: Number, source: String,
  published: { type: Boolean, default: false },
});
export const Progress = make('Progress', {
  user: ref('User'), question: ref('Question'),
  status: { type: String, enum: ['todo', 'attempted', 'solved'], default: 'todo' },
  bookmarked: { type: Boolean, default: false },
}, { user: 1, question: 1 });

export const TestAttempt = make('TestAttempt', {
  user: ref('User'),
  csScore: Number, csTotal: Number,
  dsaSolved: Number, dsaTotal: Number,
  seconds: Number,
});

export const NoteProgress = make('NoteProgress', {
  user: ref('User'), topic: { type: String, required: true },
  bookmarked: { type: Boolean, default: false }, completed: { type: Boolean, default: false },
}, { user: 1, topic: 1 });