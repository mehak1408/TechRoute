# TechRoute design

## Pages
- `/` company search, "continue preparing"
- `/companies` search and filter grid
- `/companies/:slug` tabs: Roadmap, OA, Technical, HR, CS Fundamentals, Experiences
- `/fundamentals/:subject` OS, DBMS, OOP, CN, SQL
- `/dashboard` progress per company, bookmarks
- `/login`, `/register`
- `/admin` companies, questions, resources, CSV import

## Structure
    techroute/
      server/src/  models.js, app.js, import.js
      client/src/  api/ components/ pages/ context/ (step 2)

## Database (MongoDB)
- users: name, email (unique), passwordHash, role
- companies: slug (unique), name, hiringProcess[{round, title, details}], guide
- questions: key (unique), kind (coding|cs|hr), title, url, difficulty, topics[], subject, answer
- companyquestions: company, question, rounds[], windows[], frequency, curated, askedYears[]
- resources: company, type (experience|guide), title, body, year, source, published
- progress: user, question, status, bookmarked (unique per user+question)

One question is stored once and linked to many companies, so solving it counts everywhere.

## Data honesty
The repo supplies title, link, difficulty, acceptance, frequency and recency window.
Rounds, topics, years and experiences are entered by an admin with a source. Untagged
questions show as "Round not confirmed" and are never guessed.

## UI
A clean, light study tool. Ink #172033, paper #F7F9FC, surface #FFFFFF, route blue #2457D6,
solved green #16805B. Difficulty always has a text label. Font: IBM Plex Sans.

The signature element is the company's hiring route, a real sequence that doubles as the round filter:

    [Logo] Amazon                                  34 of 120 solved
    (1) Online Assessment --- (2) Technical --- (3) HR
    Recency [6 months v]  Difficulty [All v]  Topic [All v]  [search]
    [ ] Two Sum          Easy    Arrays    frequency 100%   bookmark

On phones the route stacks vertically and table rows become two lines.

## Build order
1. Backend, schema, importer (done)
2. React app: company list, company page, login
3. Progress dashboard and bookmarks
4. Admin dashboard
5. CS Fundamentals content, experiences, deployment
