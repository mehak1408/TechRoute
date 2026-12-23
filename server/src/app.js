import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import * as M from './models.js';
import { buildTest, saveTest, listTests } from './test.js';
import aiResume from './ai-resume.js';

const { MONGO_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');
const app = express();
app.use(helmet(), cors({ origin: CLIENT_URL }), express.json({ limit: '200kb' }));
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };

const auth = async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET);
    req.user = await M.User.findById(id);
  } catch { req.user = null; }
  if (!req.user) return res.status(401).json({ error: 'Log in to continue' });
  next();
};
const admin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' });
const session = (u) => ({
  token: jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '7d' }),
  user: { id: u.id, name: u.name, role: u.role },
});

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8) fail(400, 'Password needs 8 or more characters');
  const passwordHash = await bcrypt.hash(password, 12);
  res.status(201).json(session(await M.User.create({ name, email, passwordHash })));
});
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await M.User.findOne({ email: String(email).toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) fail(401, 'Wrong email or password');
  res.json(session(user));
});

app.use('/api/resume-review', aiResume);

app.get('/api/companies', async (req, res) => {
  const q = String(req.query.q ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  res.json(await M.Company.find({ name: new RegExp(q, 'i') }).select('slug name').sort('name'));
});
app.get('/api/companies/:slug', async (req, res) => {
  const company = await M.Company.findOne({ slug: req.params.slug });
  if (!company) fail(404, 'Company not found');
  const resources = await M.Resource.find({ company: company.id, published: true });
  res.json({ company, resources });
});
app.get('/api/companies/:slug/questions', async (req, res) => {
  const company = await M.Company.findOne({ slug: req.params.slug });
  if (!company) fail(404, 'Company not found');
  const { round, window = 'all', difficulty, topic } = req.query;
  const filter = { company: company.id, windows: String(window) };
  if (round) filter.rounds = String(round);
  if (window === 'any') delete filter.windows;
  const match = {};
  if (difficulty) match.difficulty = String(difficulty);
  if (topic) match.topics = String(topic);
  const links = await M.CompanyQuestion.find(filter).populate({ path: 'question', match }).sort('-frequency');
  res.json(links.filter((l) => l.question));
});

app.get('/api/test', auth, buildTest);
app.post('/api/tests', auth, saveTest);
app.get('/api/tests', auth, listTests);

app.get('/api/fundamentals/:subject', async (req, res) =>
  res.json(await M.Question.find({ kind: 'cs', subject: String(req.params.subject) })));

app.get('/api/notes', auth, async (req, res) =>
  res.json(await M.NoteProgress.find({ user: req.user.id })));
app.put('/api/notes/:topic', auth, async (req, res) => {
  const { bookmarked, completed } = req.body ?? {};
  res.json(await M.NoteProgress.findOneAndUpdate(
    { user: req.user.id, topic: req.params.topic },
    JSON.parse(JSON.stringify({ bookmarked, completed })),
    { upsert: true, new: true, runValidators: true }));
});

app.get('/api/progress', auth, async (req, res) =>
  res.json(await M.Progress.find({ user: req.user.id }).populate('question')));
app.put('/api/progress/:questionId', auth, async (req, res) => {
  const { status, bookmarked } = req.body ?? {};
  if (!(await M.Question.exists({ _id: req.params.questionId }))) fail(404, 'Question not found');
  res.json(await M.Progress.findOneAndUpdate(
    { user: req.user.id, question: req.params.questionId },
    JSON.parse(JSON.stringify({ status, bookmarked })),
    { upsert: true, new: true, runValidators: true }));
});

const managed = { companies: M.Company, questions: M.Question, resources: M.Resource, links: M.CompanyQuestion };
for (const [path, Model] of Object.entries(managed)) {
  const base = `/api/admin/${path}`;
  app.get(base, auth, admin, async (req, res) =>
    res.json(await Model.find().sort('-_id').skip(Number(req.query.skip) || 0).limit(50)));
  app.post(base, auth, admin, async (req, res) => res.status(201).json(await Model.create(req.body)));
  app.patch(`${base}/:id`, auth, admin, async (req, res) =>
    res.json(await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));
  app.delete(`${base}/:id`, auth, admin, async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.sendStatus(204);
  });
}

app.use((err, req, res, next) => {
  const status = err.status ?? (err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : status === 409 ? 'Already exists' : err.message });
});
await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on ${PORT}`));