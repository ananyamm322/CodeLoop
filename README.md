# CodeLoop backend (Node.js + Express + MySQL)

## Run it
1. Install Node.js (v18+) and MySQL 8.
2. `mysql -u root -p < schema.sql`
3. Copy `.env.example` to `.env` and fill in your MySQL password and a JWT secret.
4. `npm install` then `npm start`  (API at http://localhost:3000)

## Endpoints (all except signup/login need `Authorization: Bearer <token>`)
| Method | URL | Purpose |
|---|---|---|
| POST | /api/signup, /api/login | create account / sign in, returns token |
| GET | /api/languages/:lang/lessons | lessons + which ones the user finished |
| POST | /api/lessons/:id/complete | mark a lesson passed |
| GET / POST | /api/projects | search/list, upload (with tags, transaction) |
| DELETE | /api/projects/:id | owner only |
| GET / POST | /api/doubts | list (?guidance=1), ask |
| POST | /api/doubts/:id/replies | answer / offer guidance (seniors, faculty) |
| GET / POST | /api/hackathons | upcoming list, share one |
| GET | /api/books | reference books |

## Connecting the existing page
In codeloop.html replace each localStorage call with fetch, for example:
```js
const API='http://localhost:3000/api';
const tok=()=>localStorage.getItem('token');
const api=(p,o={})=>fetch(API+p,{...o,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok()},body:o.body&&JSON.stringify(o.body)}).then(r=>r.json());
// sign in
const r=await api('/login',{method:'POST',body:{email,password}}); localStorage.setItem('token',r.token);
// forum
const doubts=await api('/doubts');
```
