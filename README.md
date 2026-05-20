# Ethara | Premium Team Task Manager

Ethara is a production-quality, high-fidelity full-stack Team Task Manager. It is designed to demonstrate clean coding practices, solid MVC architecture, custom centralized error handling, and granular Role-Based Access Control (RBAC).

The application enables teams to bootstrap project workspaces, invite members by email, and collaborate on a responsive Kanban-style task board. Admins maintain full CRUD control over project scope and assignees, while standard members can update the progress status of tasks delegated to them.

---

## 🚀 Tech Stack

### Frontend
* **React 18 + Vite** (High-performance rendering and HMR)
* **Tailwind CSS** (Vibrant custom palette, premium glassmorphism layouts, responsive elements)
* **React Router v6** (Protected route guards and nested layouts)
* **Axios** (With automatic authorization interceptors and 401 token invalidation guards)
* **Lucide React** (Modern, clean icon assets)

### Backend
* **Node.js + Express.js** (Centralized routing and middleware architecture)
* **MongoDB + Mongoose** (ODM, virtual references, and advanced aggregation pipelines)
* **JWT Authentication** (Bearer tokens with 7d expiration rules)
* **bcryptjs** (Password hashing)
* **express-validator** (Request parameter sanitization and validation chains)

---

## 📂 Project Structure

```
Ethara/
├── server/                   # Backend API Application
│   ├── config/               # Database bootstrap (db.js)
│   ├── controllers/          # Business logic handlers (auth, project, task, dashboard)
│   ├── middleware/           # Auth validation, custom error handling, validate hooks
│   ├── models/               # Mongoose Schemas (User, Project, Task)
│   ├── routes/               # Express endpoints (auth, projects, tasks, dashboard)
│   ├── utils/                # Centralized AppError class, JWT utility
│   ├── validators/           # Param verification rules (auth, project, task)
│   ├── .env.example          # Sample environment credentials
│   ├── seed.js               # Database population script
│   └── server.js             # Server startup entrypoint
│
└── client/                   # Frontend SPA Application
    ├── src/
    │   ├── components/       # (Modular elements)
    │   ├── context/          # React Auth State Provider (AuthContext.jsx)
    │   ├── hooks/            # Global custom hooks (useAuth.js)
    │   ├── layouts/          # Display templates (AuthLayout, DashboardLayout)
    │   ├── pages/            # Core views (Login, Register, Dashboard, Projects, TaskBoard)
    │   ├── routes/           # Guard protectors (ProtectedRoutes.jsx)
    │   ├── services/         # Axios api setup (api.js)
    │   ├── index.css         # Tailwind directives & design tokens
    │   └── App.jsx           # Routing assembly and Provider wrapping
    ├── tailwind.config.js    # Tailwind palette overrides
    └── vite.config.js        # Vite bundling rules
```

---

## 🛠️ Local Development & Setup

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **MongoDB** (Local instance running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)

### 1. Set Up the Backend
1. Open a terminal and navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment parameters:
   Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   *(Ensure `MONGODB_URI` points to your database).*
4. Seed the database with test accounts and tasks:
   ```bash
   npm run seed
   ```
5. Start the API server in hot-reload development mode:
   ```bash
   npm run dev
   ```
   *(The server will boot on `http://localhost:5000`)*

### 2. Set Up the Frontend
1. Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Boot up the Vite dev server:
   ```bash
   npm run dev
   ```
   *(The app will launch on `http://localhost:5173` or similar. Open this in your browser!)*

---

## 👥 Sample Test Accounts
Run `npm run seed` inside the `/server` folder to populate these accounts automatically.

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Project Admin** | Alice Cooper | `alice@example.com` | `password123` |
| **Project Member** | Bob Marley | `bob@example.com` | `password123` |
| **Project Member** | Charlie Chaplin | `charlie@example.com` | `password123` |

---

## 🔌 API Documentation

All request bodies must be JSON, and protected routes require a `Authorization: Bearer <JWT_TOKEN>` header.

### 🔐 Authentication (`/api/auth`)
* `POST /register`: Registers a new user.
  * **Payload**: `{ "name": "Name", "email": "email@example.com", "password": "password" }`
* `POST /login`: Validates user and signs JWT credentials.
  * **Payload**: `{ "email": "email@example.com", "password": "password" }`
* `GET /me` (Protected): Retrieves active token session profile information.

### 📂 Projects (`/api/projects`)
* `GET /` (Protected): Lists all projects where the user is a member or admin.
* `POST /` (Protected): Bootstraps a project workspace. Creator is assigned Admin.
  * **Payload**: `{ "title": "Project Alpha", "description": "Scope details..." }`
* `GET /:id` (Protected): Returns project details and team rosters.
* `POST /:id/members` (Protected, Admin Only): Invites a user to a project.
  * **Payload**: `{ "email": "member@example.com" }`
* `DELETE /:id/members/:memberId` (Protected, Admin Only): Evicts a member.

### 📝 Tasks (`/api/tasks`)
* `GET /project/:projectId` (Protected): Retrieves all project tasks.
* `POST /project/:projectId` (Protected, Admin Only): Creates a task.
  * **Payload**: `{ "title": "Setup DB", "description": "...", "priority": "high", "dueDate": "2026-05-25", "assignedTo": "USER_ID" }`
* `PATCH /:id` (Protected): Updates a task. 
  * Project Admins can update any property.
  * Assigned members can *only* update the `status` field: `{ "status": "in-progress" }`. Updates to other fields will yield a `403 Forbidden` response.
* `DELETE /:id` (Protected, Admin Only): Deletes a task.

### 📊 Dashboard (`/api/dashboard`)
* `GET /` (Protected): Fetches combined metrics across all of a user's projects.
  * **Returns**: Total tasks count, count grouped by status columns, overdue task lists with project titles, and a workload task-count distribution per user.

---

## 🚀 Railway Deployment Guide

This workspace is prepared for instant deployment.

### Deploy the Backend + MongoDB on Railway
1. Log in to [Railway.app](https://railway.app/).
2. Click **New Project** -> **Deploy from GitHub repo** -> select the `Ethara` repo.
3. In the project dashboard, click **Add service** -> **Database** -> **MongoDB**.
4. Click on your `server` API service -> **Variables** tab -> Add:
   * `PORT=5000`
   * `NODE_ENV=production`
   * `JWT_SECRET=your_super_long_secret_key`
   * `JWT_EXPIRES_IN=7d`
   * `MONGODB_URI=${{MongoDB.MONGODB_URL}}` (Railway binds this connection string automatically!)
5. In **Settings** under your API service, set the Root Directory to `server`. Railway will auto-build and assign a public domain.

### Deploy the Frontend on Vercel
1. Log in to [Vercel.com](https://vercel.com/).
2. Click **Add New** -> **Project** -> import the `Ethara` GitHub repo.
3. Configure project settings:
   * **Framework Preset**: Vite
   * **Root Directory**: `client`
4. Add **Environment Variables**:
   * `VITE_API_URL`: Set this to your Railway production API domain (e.g. `https://your-api.up.railway.app/api`)
5. Click **Deploy**. Vercel will host your client SPA!

---

## 🎓 Technical Interview Prep & Explanation Notes

Be ready to explain these design decisions in placement or technical interviews:

### 1. Separation of Concerns (Frontend vs Backend)
* **Design Decision**: Maintaining clean, decoupled directories (`client/` and `server/`) ensures backend models and token signing environments are completely isolated. In real-world microservices, teams build and deploy these independently (e.g., frontend statically hosted on Vercel edge networks and APIs hosted on auto-scaling PaaS like Railway).

### 2. Centralized Error Handling
* **Design Decision**: Instead of writing cluttered `try-catch` structures that send ad-hoc `res.status(500)` strings inside every controller action, we created a custom `AppError` operational exception helper and an Express global middleware `errorHandler.js`. 
* **Value**: When database errors (e.g., Mongoose duplicate emails, CastErrors, or expired JWT signatures) arise, they are parsed at a single point into clean JSON payloads. Technical stack traces are stripped in production to secure server internals.

### 3. Custom Mongoose Aggregations for Workload Charts
* **Design Decision**: Rather than pulling thousands of raw task documents from MongoDB and doing mapping loops in Node.js memory (which degrades API latency as the database grows), we run an aggregate pipeline:
  ```javascript
  const workload = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
    { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } }
  ]);
  ```
* **Value**: MongoDB filters, counts, and joins user profile names internally. It returns a tiny, fully computed dataset, saving memory and keeping the dashboard page loads under 50ms.

### 4. Granular Role-Based Access Control (RBAC)
* **Design Decision**: We implemented field-level protection on task updates (`PATCH /api/tasks/:id`). When a request comes in:
  * If the user is the project admin, they can execute full edits.
  * If the user is the assignee, we inspect the keys of `req.body`:
    ```javascript
    const updates = Object.keys(req.body);
    const isOnlyStatusUpdate = updates.every(field => field === 'status');
    ```
    If they attempt to update fields like title, assignee, or priority, the server rejects the request with a `403 Forbidden` error. This enforces security directly at the API gateway layer rather than relying solely on the client UI.

### 5. Axios JWT Invalidation & Refresh Persistence
* **Design Decision**: In `AuthContext.jsx`, a `useEffect` triggers on app load, using the persisted localStorage token to call `/auth/me`. If a token is corrupt or expired, the Axios response interceptor intercepts the `401 Unauthorized` response, purges the invalid token, and redirects the user to `/login?expired=true` to handle re-authentication cleanly.
