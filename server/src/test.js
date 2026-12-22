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
