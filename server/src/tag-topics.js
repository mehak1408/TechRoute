// Adds topic tags to imported questions. Questions that already have topics are left alone.
import mongoose from 'mongoose';
import { Question } from './models.js';

const url = 'https://raw.githubusercontent.com/neenza/leetcode-problems/HEAD/merged_problems.json';
const res = await fetch(url);
if (!res.ok) throw new Error(`Could not download topics (${res.status})`);
const { questions } = await res.json();
const ops = questions.filter((q) => q.topics?.length).map((q) => ({
  updateOne: { filter: { key: `lc-${q.frontend_id}`, topics: { $size: 0 } }, update: { $set: { topics: q.topics } } },
}));
await mongoose.connect(process.env.MONGO_URI);
const result = await Question.bulkWrite(ops);
const left = await Question.countDocuments({ kind: 'coding', topics: { $size: 0 } });
console.log(`Tagged ${result.modifiedCount} questions. ${left} still have no topic.`);
await mongoose.disconnect();
