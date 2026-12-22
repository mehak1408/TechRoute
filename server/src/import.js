// Usage: npm run import -- /path/to/cloned-repo amazon google microsoft
import { readFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';
import mongoose from 'mongoose';
import { Company, Question, CompanyQuestion } from './models.js';

const [dir, ...slugs] = process.argv.slice(2);
if (!dir || !slugs.length) throw new Error('Give the repo path and at least one company folder');
const windows = ['all', 'thirty-days', 'three-months', 'six-months', 'more-than-six-months'];
const upsert = { upsert: true, new: true };
await mongoose.connect(process.env.MONGO_URI);

for (const slug of slugs) {
  const name = slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  const company = await Company.findOneAndUpdate({ slug }, { $setOnInsert: { name } }, upsert);
  // Clear old recency tags so a re-import stays accurate; admin tags are kept.
  await CompanyQuestion.updateMany({ company: company.id }, { windows: [] });
  for (const window of windows) {
    const csv = await readFile(`${dir}/${slug}/${window}.csv`, 'utf8').catch((e) => {
      if (e.code === 'ENOENT') return '';
      throw e;
    });
    for (const row of parse(csv, { columns: true, skip_empty_lines: true })) {
      const q = await Question.findOneAndUpdate(
        { key: `lc-${row.ID}` },
        { title: row.Title, url: row.URL, difficulty: row.Difficulty }, upsert);
      const update = { $addToSet: { windows: window } };
      if (window === 'all') update.frequency = parseFloat(row['Frequency %']);
      await CompanyQuestion.updateOne({ company: company.id, question: q.id }, update, { upsert: true });
    }
  }
  console.log(`Imported ${name}`);
}
await mongoose.disconnect();
