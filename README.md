# ForexLab – Forex Trading Journal & Analytics System

ForexLab is a web-based Forex Trading Journal and Analytics System developed as an individual project for the **ICT2308 – Database Systems** course at Rajarata University of Sri Lanka.

The system helps traders record and manage their trading activities, organize trading strategies, maintain journal notes, categorize trades using tags, and review trading performance through an analytics dashboard.

---

## 1. Project Overview

ForexLab provides a centralized platform for managing Forex trading records and analyzing trading performance.

The application uses a React frontend, an Express.js backend, and a relational MariaDB database.

### Main Features

- **Dashboard**
  - Overview of total, open, and closed trades
  - Winning and losing trade statistics
  - Win rate and total profit/loss
  - Average winning and losing trade values
  - Profit factor
  - Monthly profit/loss chart
  - Instrument performance chart
  - Trading session performance chart
  - Profit/loss calendar with daily trade details
  - Recent trades overview

- **Trade Management**
  - Create, view, update, and delete trades
  - Record instrument, trading account, strategy, and trading session
  - Record entry price, exit price, stop loss, take profit, and position size
  - Manage open and closed trade statuses
  - Record profit/loss and closing reason
  - Apply validation to trade information

- **Trading Account Management**
  - Create, view, update, and delete trading accounts
  - Store account names and related account information
  - Prevent deletion of accounts associated with trades

- **Strategy Management**
  - Create, view, update, and delete trading strategies
  - Store strategy names and descriptions

- **Instrument Management**
  - Manage trading instruments
  - Store instrument symbols and asset types

- **Trading Session Management**
  - Manage trading sessions
  - Store session names and trading hours

- **Trade Journal**
  - Create, view, update, and delete journal notes
  - Associate journal notes with individual trades
  - View related trade information

- **Tag Management**
  - Create, view, update, and delete tags
  - Assign tags to trades
  - Remove assigned tags
  - Prevent duplicate tag assignments

---

## 2. Technologies Used

### Frontend

| Technology | Purpose |
|---|---|
| React | Building the user interface |
| Vite | Frontend development and build tool |
| JavaScript | Application logic |
| CSS | Styling and responsive layouts |
| Axios | HTTP requests to the backend |
| React Router | Client-side navigation |
| Lucide React | Icons |
| Recharts | Dashboard charts |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MySQL2 | Database connectivity |
| MariaDB | Relational database management |
| Helmet | HTTP security headers |
| CORS | Cross-origin request configuration |
| dotenv | Environment variable management |
| Nodemon | Backend development and automatic restarting |

---

## 3. Project Structure

The project is organized into separate frontend and backend applications.

```text
forex-lab/
│
├── README.md
│
├── forex-lab-frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .gitignore
│   ├── package.json
│   └── vite.config.js
│
└── forex-lab-backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   └── routes/
    ├── data/
    ├── .env.example
    ├── .gitignore
    ├── package.json
    └── server.js
```

*Note: The structure above shows the main application folders. Individual files may vary as the project develops.*

---

## 4. Database Design

ForexLab uses a relational database named `forex_lab`.

The database is designed to organize trading information into related tables and reduce unnecessary data duplication.

### Database Tables

| Table | Description |
|---|---|
| `users` | Stores user information |
| `trading_accounts` | Stores trading account details |
| `strategies` | Stores trading strategies |
| `instruments` | Stores trading instruments |
| `market_data` | Stores market price data |
| `trading_sessions` | Stores trading session information |
| `trades` | Stores individual trading records |
| `trade_notes` | Stores journal notes associated with trades |
| `tags` | Stores available trade tags |
| `trade_tags` | Connects trades with their assigned tags |

### Database Relationships

The database uses primary keys and foreign keys to maintain relationships between related records.

Examples include:

- A trading account can be associated with multiple trades.
- A strategy can be associated with multiple trades.
- An instrument can be associated with multiple trades.
- A trading session can be associated with multiple trades.
- A trade can have multiple journal notes.
- A trade can have multiple tags.
- A tag can be assigned to multiple trades.

The `trade_tags` table implements the many-to-many relationship between trades and tags.

The database is structured according to relational database design principles, with normalization applied to reduce data redundancy and improve data consistency.

---

## 5. System Requirements

Before running the application, install the following software:

- Node.js and npm
- WAMP Server or another compatible MariaDB/MySQL server
- A web browser
- A code editor such as Visual Studio Code

The project was developed and tested using:

- Node.js
- React with Vite
- Express.js
- MariaDB 11.4.9
- WAMP Server
- Database port: `3307`
- Backend port: `5000`
- Frontend development port: `5173`

---

## 6. Installation and Setup

### Step 1 – Clone or Extract the Project

Clone the repository:

```bash
git clone https://github.com/Sasanka20020320/forex-lab.git
```

Alternatively, extract the submitted project ZIP file.

Open the project root directory:

```bash
cd forex-lab
```

### Step 2 – Set Up the Database

1. Start WAMP Server.
2. Make sure the MariaDB/MySQL database service is running.
3. Open phpMyAdmin or another database management tool.
4. Create a database named:

```sql
CREATE DATABASE forex_lab;
```

5. Import the supplied ForexLab SQL database export into the `forex_lab` database.

The SQL export should be included with the submitted project files.

### Step 3 – Configure the Backend

Open the backend directory:

```bash
cd forex-lab-backend
```

Install the backend dependencies:

```bash
npm install
```

Create a `.env` file in the backend root directory using `.env.example` as a reference.

Configure the database connection using the environment variable names defined in the backend database configuration file.

The configuration must point to the database you created. For the original development setup, the database port was `3307`.

**Important:** Do not share or commit your actual `.env` file because it may contain database credentials.

### Step 4 – Start the Backend Server

Run:

```bash
npm run dev
```

The backend server runs on:

```text
http://localhost:5000
```

To check whether the backend and database connection are working, open:

```text
http://localhost:5000/api/health
```

A successful response indicates that the backend is running and the database connection is available.

### Step 5 – Configure and Start the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd forex-lab-frontend
```

Install the frontend dependencies:

```bash
npm install
```

Check the frontend API configuration and ensure that it points to the backend server:

```text
http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Vite will provide a local development URL. With the default project configuration, open:

```text
http://localhost:5173
```

The ForexLab application should now be accessible through your browser.

---

## 7. Backend API

The backend provides REST API endpoints for communication between the frontend and the database.

The API is organized into routes and controllers for the different application modules.

### Main API Modules

| Module | Purpose |
|---|---|
| Health | Check backend and database connectivity |
| Trades | Manage trading records |
| Trading Accounts | Manage trading accounts |
| Strategies | Manage trading strategies |
| Instruments | Manage trading instruments |
| Trading Sessions | Manage trading sessions |
| Trade Notes | Manage journal notes |
| Tags | Manage tags |
| Trade Tags | Assign and remove tags from trades |

Example health-check endpoint:

```http
GET /api/health
```

Example journal endpoint:

```http
GET /api/trade-notes
```

The API uses HTTP methods such as:

- `GET` – Retrieve records
- `POST` – Create records
- `PUT` – Update records
- `DELETE` – Delete records

The backend uses parameterized SQL queries to handle database operations and reduce the risk of SQL injection.

---

## 8. Validation and Security

ForexLab includes basic validation and security measures to improve data integrity and protect application operations.

Implemented measures include:

- Server-side validation of incoming data
- Validation of record identifiers
- Required-field checks
- Input length and format validation
- Parameterized SQL queries
- Duplicate record checks where applicable
- Foreign-key-related deletion restrictions
- Trade status and closing information validation
- Request body validation
- CORS configuration for the frontend origin
- Helmet security headers
- JSON request size limitation
- Environment variables for database configuration

These measures provide basic application-level safeguards. The current version is designed as a single-user academic demonstration application and does not implement a complete authentication and authorization system.

---

## 9. Running the Application

To use ForexLab locally:

1. Start WAMP Server and ensure the database service is running.
2. Confirm that the `forex_lab` database has been imported.
3. Start the backend server from the `forex-lab-backend` directory.
4. Start the frontend server from the `forex-lab-frontend` directory.
5. Open `http://localhost:5173` in your browser.
6. Use the navigation menu to access the different application modules.

Both frontend and backend servers must remain running while using the application.

---

## 10. Known Limitations and Future Improvements

The current version focuses on the core requirements of the database systems project.

Potential future improvements include:

- User registration and authentication
- Role-based access control
- Support for multiple users
- Advanced trading performance analytics
- Importing trading history from broker platforms
- Exporting reports in PDF or Excel formats
- Advanced filtering and search functionality
- Automated market data integration
- Cloud deployment

---

## 11. Developer

**Project:** ForexLab – Forex Trading Journal & Analytics System

**Course:** ICT2308 – Database Systems

**University:** Rajarata University of Sri Lanka

**Academic Batch:** BICT Honours 2023 Batch

**Project Type:** Individual Mini Project

**GitHub Repository:**  
https://github.com/Sasanka20020320/forex-lab

---

## 12. License

This project was developed for academic purposes as part of the ICT2308 – Database Systems course at Rajarata University of Sri Lanka.