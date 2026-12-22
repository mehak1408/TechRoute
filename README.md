# TechRoute
Needs Node.js 22+, Git, and MongoDB (local or an Atlas connection string).

## First-time setup (terminal 1)
    cd server
    npm install
    cp .env.example .env        (Windows: copy .env.example .env)
Edit .env: set JWT_SECRET to a long random string, and MONGO_URI if using Atlas.

    git clone https://github.com/snehasishroy/leetcode-companywise-interview-questions ../data
    npm run import -- ../data microsoft amazon google uber adobe
    npm run seed
    npm run dev

## Website (terminal 2)
    cd client
    npm install
    npm run dev
Open http://localhost:5173

## Become admin
Register on the site, then in server/ run `npm run make-admin -- you@example.com` and log in again.
