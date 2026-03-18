# 🤖 AI Agent CLI with Groq AI

An AI Agent project built using Node.js, Express, MySQL, and Groq AI with an MVC concept without a view layer. All interactions are performed via the terminal.

## 📋 TABLE OF CONTENTS

* [Features](#features)
* [Technologies](#technologies)
* [Folder Structure](#folder-structure)
* [How to Get Groq API Key](#how-to-get-groq-api-key)
* [Installation Guide](#installation-guide)
* [Database Configuration](#database-configuration)
* [Recommended AI Models](#recommended-ai-models)
* [Usage Guide](#usage-guide)
* [REST API](#rest-api)
* [Troubleshooting](#troubleshooting)

## ✨ FEATURES

* ✅ Send prompts to AI (Groq API)
* ✅ CRUD interaction with MySQL database
* ✅ Terminal-based interactive menu
* ✅ MVC Architecture
* ✅ REST API endpoints
* ✅ Complete error handling
* ✅ Check available models
* ✅ Real-time settings update

## 🛠️ TECHNOLOGIES

* **Node.js** v14+
* **Express.js** - Web framework
* **MySQL** v5.7+
* **Groq AI API** - AI provider
* **Axios** - HTTP client
* **dotenv** - Environment variables

## 📁 FOLDER STRUCTURE

```
ai-agent-cli/
├── src/
│   ├── controllers/
│   │   └── aiController.js
│   ├── models/
│   │   └── aiModel.js
│   ├── routes/
│   │   └── aiRoutes.js
│   ├── config/
│   │   └── database.js
│   └── utils/
│       ├── grokClient.js
│       └── checkModels.js
├── .env
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## 🔑 HOW TO GET GROQ API KEY

### 1. Sign Up / Login to Groq Console

* Open the website [GroqCloud Console](https://console.groq.com)
* Click **Sign Up** if you don’t have an account, or **Login** if you already have one

### 2. Create API Key

* After logging in, click the **API Keys** menu on the left sidebar
* Click the **+ Create API Key** button
* Enter a **name** for the API Key (example: "AI Agent Project")
* Click **Submit**

### 3. Copy API Key

* After creation, the API Key will appear (format: `gsk_...`)
* **COPY AND SAVE** the API Key in a secure place
* *Note: API Key is only shown once, if lost you must create a new one*

### 4. Important Information

* Groq provides a **free tier** with certain limits
* API Keys are confidential, never share or commit them to GitHub

## 🚀 INSTALLATION GUIDE

### 1. Clone or Create Project

```bash
mkdir ai-agent-cli
cd ai-agent-cli
npm init -y
```

### 2. Install Dependencies

```bash
npm install express mysql2 dotenv axios
npm install -D nodemon
```

### 3. Setup Environment File

Create a `.env` file in the root project folder:

```env
# Server Configuration
PORT=3000

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=ai_agent_db

# Groq API Configuration (FILL WITH YOUR API KEY!)
GROQ_API_KEY=YOUR_API_KEY_HERE
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions
```

**⚠️ IMPORTANT:**

* Replace `yourpassword` with your MySQL password
* Fill the API Key with your own key
* Never commit the `.env` file to GitHub (already in .gitignore)

### 4. Login to MySQL Server

```bash
# Login to MySQL
mysql -u root -p
```

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS ai_agent_db;
USE ai_agent_db;

-- Create interactions table 
CREATE TABLE IF NOT EXISTS ai_interactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prompt TEXT NOT NULL,
    response TEXT,
    model_used VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Check result
SHOW TABLES;
EXIT;
```

### 5. Run Application

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🗄️ DATABASE COMMANDS

### View All Interactions

```sql
USE ai_agent_db;
SELECT * FROM ai_interactions ORDER BY created_at DESC;
```

### Search Interaction by Prompt

```sql
SELECT * FROM ai_interactions WHERE prompt LIKE '%hello%';
```

### Delete Old Interactions

```sql
DELETE FROM ai_interactions WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
```

### Backup Interactions

```sql
SELECT * INTO OUTFILE '/tmp/backup_interactions.sql'
FROM ai_interactions;
```

## 🤖 RECOMMENDED AI MODELS

### Models That DEFINITELY Work

| Model                         | Speed     | Context | Description                 |
| ----------------------------- | --------- | ------- | --------------------------- |
| **`llama-3.3-70b-versatile`** | Fast      | 131072  | ✅ **MOST STABLE - DEFAULT** |
| `llama-3.1-8b-instant`        | Very Fast | 131072  | For lightweight tasks       |
| `qwen/qwen3-32b`              | Medium    | 131072  | Good alternative            |

### How to Change Model

Edit the `.env` file and change the `GROQ_MODEL` value:

```env
GROQ_MODEL=llama-3.3-70b-versatile  # Recommended
# GROQ_MODEL=llama-3.1-8b-instant   # Faster alternative
# GROQ_MODEL=qwen/qwen3-32b          # Other alternative
```

### How to Check Available Models

```bash
node src/utils/checkModels.js
```

Or via application menu: **Menu 5**

## 📝 USAGE GUIDE

### Run Application

```bash
npm run dev
```

### Interactive Menu

```
╔══════════════════════════════════════╗
║            MAIN MENU                ║
╠══════════════════════════════════════╣
║ 1. Send prompt to AI                ║
║ 2. View all interactions           ║
║ 3. View interaction details        ║
║ 4. Delete interaction              ║
║ 5. Delete ALL interactions         ║
║ 6. Check available models          ║
║ 7. Check application status        ║
║ 8. Exit                            ║
╚══════════════════════════════════════╝
Select menu (1-8): 
```

### Example Usage

**Send Prompt (Menu 1):**

```
Enter prompt: give me syntax hello world in golang?

📤 Sending prompt to Groq AI (Model: llama-3.3-70b-versatile)...
✅ AI Response:
====================
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
====================
📝 Interaction ID: 1
```

**View All Interactions (Menu 2):**

```
📋 ALL INTERACTIONS LIST:
==========================
ID: 1
Prompt: give me syntax hello world in golang?
Model: llama-3.3-70b-versatile
Time: 2026-03-19 01:35:22
--------------------------
```

## 🌐 REST API

### Base URL

```
http://localhost:3000
```

### Endpoints

| Method | Endpoint            | Description             |
| ------ | ------------------- | ----------------------- |
| GET    | `/health`           | Check server health     |
| POST   | `/chat`             | Send prompt to AI       |
| GET    | `/interactions`     | Get all interactions    |
| GET    | `/interactions/:id` | Get interaction details |
| DELETE | `/interactions/:id` | Delete interaction      |

### Example API Call

```bash
# Send prompt
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello, what is AI?"}'

# View interactions
curl http://localhost:3000/interactions

# View interaction details
curl http://localhost:3000/interactions/1

# Delete interaction
curl -X DELETE http://localhost:3000/interactions/1
```

## 🎉 HAPPY TRYING!

**Happy Coding!** 🚀
