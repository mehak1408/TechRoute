import * as M from './models.js';

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const short = (q) => q.answer.split('\n')[0].trim();

// Turns stored "question + answer" pairs into multiple choice.
// Wrong options are answers to other questions, from the same subject where possible.
export function toChoices(all, count) {
  return shuffle(all).slice(0, count).map((q) => {
    const answer = short(q);
    const others = (same) => shuffle([...new Set(all
      .filter((x) => (x.subject === q.subject) === same).map(short))].filter((x) => x !== answer));
    const wrong = [...others(true), ...others(false)].slice(0, 3);
    return { _id: q._id, subject: q.subject, title: q.title, answer, options: shuffle([answer, ...wrong]) };
  });
}

export async function buildTest(req, res) {
  let dsa;
  if (req.query.company) {
    const company = await M.Company.findOne({ slug: String(req.query.company) });
    if (!company) return res.status(404).json({ error: 'Company not found' });
    const links = await M.CompanyQuestion.find({ company: company.id })
      .populate({ path: 'question', match: { kind: 'coding' } });
    dsa = shuffle(links.map((l) => l.question).filter(Boolean)).slice(0, 2);
  } else {
    dsa = await M.Question.aggregate([{ $match: { kind: 'coding' } }, { $sample: { size: 2 } }]);
  }
  const cs = await M.Question.find({ kind: 'cs', answer: { $nin: [null, ''] } })
    .select('title subject answer').lean();
  res.json({ dsa, cs: toChoices(cs, 5) });
}

// Saves one finished test. CS answers are marked here, against the stored answers.
export async function saveTest(req, res) {
  const { cs = [], dsa = [], seconds } = req.body ?? {};
  if (!Array.isArray(cs) || !Array.isArray(dsa) || cs.length > 5 || dsa.length > 2 || cs.length + dsa.length === 0) {
    return res.status(400).json({ error: 'Invalid test' });
  }
  const questions = await M.Question.find({ _id: { $in: cs.map((x) => String(x.id)) }, kind: 'cs' });
  const csScore = questions.filter((q) =>
    cs.find((x) => String(x.id) === String(q._id))?.answer === short(q)).length;
  res.status(201).json(await M.TestAttempt.create({
    user: req.user.id,
    csScore, csTotal: cs.length,
    dsaSolved: dsa.filter((x) => x.solved === true).length, dsaTotal: dsa.length,
    seconds: Math.max(0, Math.round(Number(seconds) || 0)),
  }));
}

export async function listTests(req, res) {
  res.json(await M.TestAttempt.find({ user: req.user.id }).sort('-createdAt'));
}