# AI Real Estate Lead Management and Booking Agent

A full-stack demo that helps prospective buyers describe what they need in plain English, find matching properties, capture customer leads, and schedule property visits. The backend uses an OpenAI-compatible chat-completions API with function/tool calling. Tool functions read and write data in a MySQL database using parameterized SQL.

> This is a portfolio/demo application. Use fictional or test customer data. Before real-world use, add authentication, authorization, consent and privacy notices, stronger validation, rate limiting, audit logging, and operational safeguards.

## Features

- Conversational property discovery based on budget, city/location, bedroom count, and property type.
- LLM prompt instructions and tool calling for property search, lead creation, and visit scheduling.
- MySQL-backed properties, leads, and property visits.
- Parameterized SQL for database operations.
- A React chat interface with sample prompts.
- Health and property-list API endpoints.

## Technology stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express
- Database: MySQL 8
- AI integration: OpenAI-compatible Chat Completions API with tools/function calling

## Repository layout

```text
AI-Real-Estate-Lead-Management-Agent/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── agent.js
│   │   ├── db.js
│   │   ├── index.js
│   │   └── tools.js
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql
├── .gitignore
└── README.md
```

## Requirements

- Node.js 18 or newer (Node.js 20 LTS is recommended)
- MySQL 8.x
- An API key for an OpenAI-compatible LLM provider that supports tool/function calling

## 1. Create and seed the database

From the project root, run:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `real_estate_agent` database and inserts fictional sample properties. If the `mysql` command is unavailable, open `database/schema.sql` in MySQL Workbench and execute it.

## 2. Configure and start the backend

Open a terminal:

```bash
cd server
npm install
```

Create a private `.env` file by copying `.env.example` and enter your own database credentials and LLM settings. Do not commit `.env` or expose your API key.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

Example settings:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=real_estate_agent
LLM_API_KEY=your_private_api_key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

`LLM_BASE_URL` and `LLM_MODEL` can be changed to the values supplied by another compatible provider. Provider availability, model access, and charges depend on that provider.

Start the API:

```bash
npm run dev
```

Check `http://localhost:5000/api/health`. Keep this terminal open.

## 3. Configure and start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

For a separately hosted frontend, set `VITE_API_URL` to the deployed backend URL before building the frontend. For local development, the default is `http://localhost:5000`.

## 4. Try the agent

Example prompts:

- Find 2-bedroom apartments in Hyderabad under 9,000,000.
- I am looking for a villa in Bengaluru with a budget up to 15,000,000.
- My name is Asha and my email is asha@example.com. Please register me as a lead for the property I liked.
- Schedule a visit for lead 1 to property 2 on 2027-01-15 at 11:00 AM.

The agent may ask follow-up questions when it needs missing information. Lead and visit tools run only when the required details have been provided in the conversation.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check that the API process is running |
| GET | `/api/properties` | List sample properties |
| POST | `/api/chat` | Send conversation messages to the agent |

## Notes and limitations

- Property records in `database/schema.sql` are fictional sample data.
- The database connection in this starter expects a reachable MySQL server.
- The LLM API key is required for AI chat and must remain in the backend `.env` file.
- Scheduling stores the requested date/time; it does not contact a calendar, agent, or customer.
- This demo does not include user login, role-based access, email/SMS notifications, payments, or production-grade security.
