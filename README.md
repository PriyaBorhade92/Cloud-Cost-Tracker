@'
# Cloud Cost & Resource Budget Tracker (FinOps)

A full-stack MERN application built for the **Frigga Cloud Software Developer Intern** assessment. It enables engineering and FinOps teams to monitor cloud resource spend across environments (`dev`, `staging`, `prod`), flag idle spend, and enforce monthly budget thresholds with real-time utilization alerts.

---

## Tech Stack

- **Frontend:** React (Vite), Axios, Lucide Icons, custom CSS
- **Backend:** Node.js, Express.js (Layered MVC architecture)
- **Database:** MongoDB Atlas with Mongoose ODM (Aggregation Pipeline for budget summaries)
- **Tooling:** VS Code, Thunder Client, Nodemon, ESLint

---

## Key Features

- **Per-Environment Budget Summary:** MongoDB aggregation pipeline calculates total active/idle spend, idle waste (`idleSpendUsd`), resource count, utilization percentage, and alert status (`Healthy`, `Warning`, `Exceeded`).
- **Cloud Resource CRUD:** Add, filter, search, update resource status (`Active`, `Idle`, `Terminated`), and delete cloud resources.
- **Multi-Facet Filtering:** Filter resources live by environment, cloud provider (`AWS`, `GCP`, `Azure`), status, or text search (resource name / owner team).
- **Validation & Error Handling:** Mongoose schema validation, CORS configuration, and centralized Express error middleware handling `CastError`, `ValidationError`, and duplicate key (`11000`) errors.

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
├── .gitignore
└── README.md