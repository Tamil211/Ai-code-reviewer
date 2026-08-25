# Code Reviewer

Code Reviewer is an interactive web application designed to facilitate code analysis, review, and feedback with Monaco Editor integration.

## Technology Stack

- **Frontend**: React (JavaScript) + Vite + Monaco Editor (`@monaco-editor/react`)
- **Backend**: Node.js + Express + CORS + Dotenv

## Project Structure

```text
code-reviewer/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
├── .gitignore
└── README.md
```

## Getting Started

### 1. Installation

Install dependencies for both frontend and backend:

#### Backend
```bash
cd backend
npm install
```

#### Frontend
```bash
cd frontend
npm install
```

---

### 2. Environment Configuration

Copy the example environment file for the backend:

```bash
cd backend
cp .env.example .env
```

Default backend configuration:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

### 3. Running the Application

#### Run Backend Server
```bash
cd backend
npm run dev
# or
npm start
```
The backend API will run on `http://localhost:5000`. You can verify it via `http://localhost:5000/api/health`.

#### Run Frontend Application
```bash
cd frontend
npm run dev
```
The frontend will start at `http://localhost:5173`.
