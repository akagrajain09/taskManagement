# PrimeTrade — MERN Stack Assignment

A full-stack application with **JWT Authentication**, **Role-Based Access Control**, **Task CRUD**, and **Swagger API Documentation**.

---

## 📁 Project Structure

```
primetrade assignment/
├── backend/     ← Node.js + Express + MongoDB API
└── frontend/    ← React (Vite) UI
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install

# Copy env file and fill in your values
cp .env.example .env

npm run dev
# → Runs on http://localhost:5000
# → Swagger docs: http://localhost:5000/api/docs
```

#### Required `.env` values:
| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Any long random string |
| `CLIENT_URL` | Frontend URL (http://localhost:5173) |

---

### 2. Frontend Setup

```bash
cd frontend
npm install

# Copy env file
cp .env.example .env

npm run dev
# → Runs on http://localhost:5173
```

---

## 🔑 API Endpoints (v1)

### Auth
| Method | Route | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/auth/me` | Protected |

### Tasks
| Method | Route | Access |
|---|---|---|
| GET | `/api/v1/tasks` | User (own tasks) |
| GET | `/api/v1/tasks/all` | Admin (all tasks) |
| GET | `/api/v1/tasks/:id` | User (own) |
| POST | `/api/v1/tasks` | User |
| PUT | `/api/v1/tasks/:id` | User (own) |
| DELETE | `/api/v1/tasks/:id` | User (own) |

### Users (Admin only)
| Method | Route | Access |
|---|---|---|
| GET | `/api/v1/users` | Admin |
| GET | `/api/v1/users/:id` | Admin |
| PUT | `/api/v1/users/:id` | Admin |
| DELETE | `/api/v1/users/:id` | Admin |

---

## 🔒 Security Features
- **bcryptjs** (salt rounds: 12) for password hashing
- **JWT** tokens with expiry (7d default)
- **Helmet** for HTTP security headers
- **CORS** restricted to CLIENT_URL
- **Rate limiting** — 100 requests per 15 min
- **Input validation** via express-validator
- Passwords never returned in API responses

---

## 📄 API Documentation
Swagger UI available at: `http://localhost:5000/api/docs`

---

## ☁️ Deployment

### Backend → Render
1. Push `backend/` folder to GitHub
2. New Web Service on [render.com](https://render.com)
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add env variables in Render dashboard

### Frontend → Vercel
1. Push `frontend/` folder to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Framework: Vite
4. Add `VITE_API_URL=https://your-render-url.onrender.com`

---

## 📐 Scalability Notes

- **API Versioning** (`/api/v1/`) — easy to add v2 without breaking clients
- **Modular structure** — each feature (auth, tasks, users) is self-contained
- **Stateless JWT** — horizontally scalable, no server-side session storage
- **MongoDB Atlas** — managed, auto-scaling cloud database
- **Redis caching** — can be added for `/api/v1/tasks` with `ioredis`
- **Microservices** — auth and tasks can be split into separate services
- **Load balancing** — stateless design works with Nginx or AWS ALB out-of-the-box
- **Docker** — each folder can be containerized with a simple `Dockerfile`
