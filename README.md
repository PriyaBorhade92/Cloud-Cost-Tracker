# Cloud Cost & Resource Budget Tracker (FinOps)

A full-stack MERN application built for the **Frigga Cloud Software Developer Intern** assessment. It enables engineering and FinOps teams to monitor cloud resource spend across environments (`dev`, `staging`, `prod`), flag idle spend, and enforce monthly budget thresholds with real-time utilization alerts.

---

## Tech Stack

- **Frontend:** React (Vite), Axios, Lucide Icons, custom CSS
- **Backend:** Node.js, Express.js (Layered MVC architecture)
- **Database:** MongoDB Atlas with Mongoose ODM (Aggregation Pipeline for budget summaries)
- **Tooling:** VS Code, Thunder Client, Nodemon, ESLint, Code0 (`frigga.code0`)

---

## Key Features

- **Per-Environment Budget Summary:** MongoDB aggregation pipeline calculates total active/idle spend, idle waste (`idleSpendUsd`), resource count, utilization percentage, and alert status (`Healthy`, `Warning`, `Exceeded`).
- **Cloud Resource CRUD:** Add, filter, search, update resource status (`Active`, `Idle`, `Terminated`), and delete cloud resources.
- **Multi-Facet Filtering:** Filter resources live by environment, cloud provider (`AWS`, `GCP`, `Azure`), status, or text search (resource name / owner team).
- **Validation & Error Handling:** Mongoose schema validation, CORS configuration, and centralized Express error middleware handling `CastError`, `ValidationError`, and duplicate key (`11000`) errors.

---

## Screenshots

![Cloud Cost & Budget Tracker Dashboard](./docs/dashboard.png)

*(If you haven't placed `dashboard.png` in a `docs/` folder yet, save your screenshot as `docs/dashboard.png` inside the root folder and push it.)*

---

## Project Structure

```text
frigga-cloud-cost-tracker/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/client.js    # Axios API client
│   │   ├── App.jsx          # Main dashboard UI
│   │   └── index.css        # Dashboard styling
│   └── .env.example
├── server/                  # Express + Mongoose backend
│   ├── config/db.js         # MongoDB connection
│   ├── controllers/         # Business logic & aggregations
│   ├── middleware/          # Centralized error handler
│   ├── models/              # CloudResource & BudgetLimit schemas
│   ├── routes/              # REST API routes
│   ├── utils/seed.js        # Sample data seeder
│   ├── server.js            # Express entry point
│   └── .env.example
├── docs/
│   └── dashboard.png        # Dashboard screenshot
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Backend Setup (`server/`)
```powershell
cd server
npm install
```

Create `server/.env` (based on `server/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/frigga_finops?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Seed the database and start the server:
```powershell
npm run seed
npm run dev
```
The API will run on `http://localhost:5000`.

### 2. Frontend Setup (`client/`)
In a second terminal:
```powershell
cd client
npm install
```

Create `client/.env` (based on `client/.env.example`):
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the Vite dev server:
```powershell
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | API health check |
| `GET` | `/api/budgets/summary` | Aggregated spend, idle cost, and alert status per environment |
| `PUT` | `/api/budgets/:environment` | Create or update monthly budget cap & alert threshold |
| `GET` | `/api/resources` | List resources (supports `?environment=`, `?provider=`, `?status=`, `?search=`) |
| `POST` | `/api/resources` | Create a new cloud resource |
| `PATCH` | `/api/resources/:id` | Update a resource (status, cost, owner team, etc.) |
| `DELETE` | `/api/resources/:id` | Delete a cloud resource |

---

## AI Development Experience (Code0)

I used the **Code0 VS Code extension (`frigga.code0`)** as a development assistant alongside my own design, verification, and testing. Below are 4 specific activities where Code0 assisted:

1. **Layered MVC Backend Scaffolding**
   - *How Code0 helped:* Helped organize the Express/Mongoose backend into `config/`, `models/`, `controllers/`, `routes/`, and `middleware/`.
   - *What I independently verified:* Checked every route path, HTTP status code, and Mongoose schema constraint (`enum` values for providers, environments, and statuses).
   - *Outcome:* Clean, maintainable REST API with centralized error handling (`CastError`, `ValidationError`, duplicate keys).

2. **MongoDB Aggregation Pipeline (`getBudgetSummary`)**
   - *How Code0 helped:* Assisted in drafting the Mongoose aggregation pipeline to calculate total spend, idle spend (`idleSpendUsd`), and utilization percentage per environment.
   - *What I independently verified:* Tested `GET /api/budgets/summary` in the browser and confirmed the math against my seeded records (`dev`: $85/$300 = 28.3%, `staging`: $490/$600 = 81.7% with $490 idle, `prod`: $1,760/$2,000 = 88%).
   - *Outcome:* Accurate real-time budget alert statuses (`Healthy`, `Warning`, `Exceeded`).

3. **React Dashboard & Interactive Filtering (`App.jsx`)**
   - *How Code0 helped:* Helped structure the Axios API client (`client/src/api/client.js`), budget summary cards, resource table, and Add Resource modal.
   - *What I independently verified:* Tested creating, filtering (environment, provider, status, search), updating status, and deleting resources end-to-end against MongoDB Atlas.
   - *Outcome:* Responsive single-page FinOps dashboard connected via `VITE_API_BASE_URL`.

4. **Debugging ESLint `react-hooks/set-state-in-effect`**
   - *How Code0 helped:* Diagnosed the ESLint warning triggered by calling `loadDashboard()` synchronously inside `useEffect`.
   - *What I independently verified:* Refactored the effect to run an inner `async` function with an `ignore` cleanup flag and confirmed the VS Code Problems panel dropped to 0 errors.
   - *Outcome:* Zero ESLint errors while preserving live filter reloads and the Refresh button.

---

## Known Limitations

- Single-currency reporting (USD only).
- No user authentication or role-based access control (designed as a focused internal FinOps demo).
- Local-only deployment by default (runs on `localhost:5000` and `localhost:5173`).

---

## Author

- **Priya Borhade** — GitHub: [@PriyaBorhade92](https://github.com/PriyaBorhade92)