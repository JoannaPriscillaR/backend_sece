# backendsece

A REST API for a small product catalog, built with Express 5 and MongoDB. Users sign up as **buyers** or **sellers**, log in to receive a JWT, and then:

- any logged-in user can browse products
- sellers can create, update and delete **their own** products
- admins can update and delete **any** product

The API also applies these security measures: security headers (Helmet), rate limiting, bcrypt password hashing, Zod input validation, ownership checks, and error responses that never expose internal details.

## Tech stack

| Concern        | Library                         |
| -------------- | ------------------------------- |
| HTTP server    | express 5                       |
| Database       | MongoDB via mongoose 9          |
| Auth           | jsonwebtoken (HS256), bcrypt    |
| Validation     | zod 4                           |
| Security       | helmet, cors, express-rate-limit |
| Email          | nodemailer (Gmail)              |
| Logging        | morgan                          |
| Tests          | jest, supertest                 |

## Prerequisites

- **Node.js 20 or later.** Express 5 and Jest 30 need a recent Node; development used Node 24.
- **A MongoDB database**, either local or MongoDB Atlas.
- **A Gmail account with an App Password.** This is optional and only needed for the welcome emails.

## Setup

```bash
git clone <repo-url>
cd backendsece
npm install
```

Create a `.env` file in the project root (it is already listed in `.gitignore`):

```env
PORT=3000
MONGODBURL=mongodb://localhost:27017/backendsece
JWTSECRET=replace-with-a-long-random-string
GMAILUSER=you@gmail.com
GMAILPASS=your-gmail-app-password
```

You can generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then start the server:

```bash
npm run dev     # with nodemon, which restarts on file changes
npm start       # plain node
```

Check that it's running:

```bash
curl http://localhost:3000/health
# {"msg":"server is active 🟢"}
```

## Environment variables

| Variable     | Required | Default | Used in              | Purpose |
| ------------ | -------- | ------- | -------------------- | ------- |
| `MONGODBURL` | **yes**  | none    | `config/db.js`       | MongoDB connection string |
| `JWTSECRET`  | **yes**  | none    | `usercontrollers.js`, `aunthentication.js` | Secret for signing and verifying JWTs |
| `PORT`       | no       | `3000`  | `server.js`          | HTTP port |
| `GMAILUSER`  | no*      | none    | `utils/gmail.js`     | Gmail address that sends the welcome emails |
| `GMAILPASS`  | no*      | none    | `utils/gmail.js`     | Gmail **App Password**, not your normal account password |
| `NODE_ENV`   | no       | none    | `app.js`, `globalcatches.js` | When set to `test`, turns off request logging and error stack logging |

\* If the Gmail variables are missing or wrong, registration still succeeds. The email failure is only logged to the console.

**Startup checks:** `server.js` exits immediately if `MONGODBURL` or `JWTSECRET` is missing. It also exits if it cannot connect to MongoDB.

**Unused variables:** the local `.env` also defines `REDISHOST`, `REDISPORT` and `REDISPASSWORD`. No code reads them yet, so you can leave them out until Redis is added.

**DNS note:** `config/db.js` sets Node's DNS resolvers to Google DNS (`8.8.8.8`, `8.8.4.4`). This helps `mongodb+srv://` Atlas URLs resolve on networks with broken SRV lookups. It does not work on networks that block outbound DNS to those servers.

## Project structure

```
server.js              Entry point: loads .env, checks required vars, connects to the DB, starts listening
app.js                 Express app: middleware, routes, 404 and error handlers (exported for tests)
config/db.js           Mongoose connection
routes/                Route definitions (userroutes, productroutes)
controllers/           Request handlers
middlewares/
  aunthentication.js   Verifies the Bearer JWT and sets req.user
  authorization.js     Role check: accessroles('seller','admin')
  validate.js          Generic zod validation for params, query and body
  ratelimit.js         Global limiter plus a stricter limiter for login and register
  globalcatches.js     404 handler and central error handler
models/                Mongoose schemas (users, products)
validators/            Zod schemas for requests
utils/gmail.js         Welcome email sender
Tests/                 Jest test suites (setup.js sets NODE_ENV and JWTSECRET)
```

## API reference

Every protected route needs this header:

```
Authorization: Bearer <token>
```

### Auth (`/api`)

| Method | Path            | Auth | Body |
| ------ | --------------- | ---- | ---- |
| POST   | `/api/register` | none | `{ username, email, password, role }` |
| POST   | `/api/login`    | none | `{ email, password }` and returns `{ token }` |

Validation rules:
- `username` must be 3–30 characters, using only letters, numbers and `_`.
- `password` must be 8–72 characters and include a lowercase letter, an uppercase letter and a number.
- `role` must be `seller` or `buyer`. Admin accounts cannot be self-registered; create them directly in the database.
- Tokens expire after **10 days**.
- Both routes are rate limited to **20 requests per 15 minutes per IP**.

### Products

| Method | Path                        | Roles          | Notes |
| ------ | --------------------------- | -------------- | ----- |
| GET    | `/products?maxlimit=20`     | any logged in  | `maxlimit` 1–100, default 20 |
| GET    | `/product?pid=<id>`         | any logged in  | Fetch one product by id |
| POST   | `/products`                 | seller, admin  | `{ title, price, image }` |
| POST   | `/bulkproducts`             | seller, admin  | Array of 1–100 products |
| PATCH  | `/product/:id`              | seller, admin  | Any subset of `title`, `price`, `image`. Sellers can only update their own products |
| DELETE | `/product/:id`              | seller, admin  | Sellers can only delete their own products |

`sellerId` is always taken from the token. The API never accepts it from the request body.

### Example flow

```bash
curl -X POST localhost:3000/api/register -H 'Content-Type: application/json' \
  -d '{"username":"alice","email":"alice@example.com","password":"Passw0rd!","role":"seller"}'

TOKEN=$(curl -s -X POST localhost:3000/api/login -H 'Content-Type: application/json' \
  -d '{"email":"alice@example.com","password":"Passw0rd!"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl -X POST localhost:3000/products -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Keyboard","price":49.99,"image":"https://example.com/kb.png"}'

curl "localhost:3000/products?maxlimit=10" -H "Authorization: Bearer $TOKEN"
```

### Error responses

| Status | When |
| ------ | ---- |
| 400 | Validation failed (`errors` lists each problem), malformed JSON, or an invalid ObjectId |
| 401 | Token missing, invalid or expired, or wrong login credentials |
| 403 | Your role is not allowed on this route |
| 404 | Route or product not found (including another seller's product) |
| 409 | Username or email already exists |
| 413 | Request body larger than 100 KB |
| 429 | Rate limit exceeded |
| 500 | Unexpected error. Returns a generic message; the details are logged on the server |

## Rate limits

| Scope                   | Limit                 |
| ----------------------- | --------------------- |
| All routes              | 3000 requests per 15 minutes per IP |
| `/api/register`, `/api/login` | 20 requests per 15 minutes per IP |

## Testing

```bash
npm test                # run all suites
npm run test:coverage   # write a coverage report to coverage/
```

The tests mock mongoose models and nodemailer, so they **need neither MongoDB nor a `.env` file**. `Tests/setup.js` sets `NODE_ENV=test` and a test `JWTSECRET`. There are currently 11 suites with 120 tests, and all of them pass.

## Notes and known gaps

- `coverage/` is committed to git. You may want to add it to `.gitignore`.
- There is no `.env.example` file. The [Environment variables](#environment-variables) section above serves as the template.
- The Redis variables in `.env` are placeholders; Redis is not used yet.
