# 🍃 PathPilot Dual-Engine MongoDB & JSON Fallback / Synchronization System

PathPilot features an enterprise-grade **Dual-Engine Database Architecture**:
1. **Primary Engine:** MongoDB (Local or Atlas)
2. **Fallback Engine:** Thread-safe, crash-safe JSON document store (`data/db.json`)
3. **Resilience Engine:** Persistent operation journal (`data/sync-journal.json`) with automatic reconnection and idempotent bi-directional recovery synchronization.

---

## 🚀 How It Works

* **MongoDB Online:** All queries and mutations target MongoDB as the source of truth. Writes are transparently mirrored to the local fallback cache as a live standby.
* **MongoDB Drop / Outage:** When MongoDB disconnects, drops sockets, or is unavailable at startup, the backend automatically transitions to `data/db.json` fallback mode without throwing 500 errors to users. All CRUD operations remain fully functional.
* **Persistent Sync Journal:** All inserts, updates, and deletes performed during an outage are recorded in `data/sync-journal.json` with monotonic ISO timestamps, collection name, operation type, and document keys.
* **Automatic Reconnection & Recovery:** A background monitor probes MongoDB with exponential backoff (3s to 30s). Once MongoDB is back online and responds to ping, the recovery engine reconciles missing records, resolves conflicts via timestamp comparison, executes pending mutations, verifies MongoDB acknowledgments, and safely marks operations as synced.
* **Data Safety:** `data/db.json` is never cleared or wiped. Atomic writes (temp file + rename) prevent file corruption.

---

## ⚡ Step-by-Step Setup Guide

### 1. Configure `.env`
Create `.env` based on `.env.example`:
```bash
cp .env.example .env
```

Ensure your `.env` contains:
```env
MONGODB_URI="mongodb://localhost:27017/pathpilot"
JWT_SECRET="pathpilot-secure-dev-secret-key-2026"
```

### 2. Start MongoDB Locally

#### Option A: Docker (Fastest)
```bash
docker run -d -p 27017:27017 --name pathpilot-mongo mongo:latest
```

#### Option B: Native MongoDB Service
* **macOS (Homebrew):** `brew services start mongodb/brew/mongodb-community`
* **Linux (systemd):** `sudo systemctl start mongod`
* **Windows:** Starts automatically as a Windows Service (`MongoDB Server`).

### 3. Start PathPilot
```bash
# In development (with live Vite middlewares):
npm run dev

# Or build and run in production mode:
npm run build
npm start
```

### 4. Run the Automated Recovery & Sync Test Suite
```bash
npm test
```
The test suite validates:
- MongoDB available at startup
- MongoDB unavailable at startup
- MongoDB disconnecting while app is running (automatic fallback)
- MongoDB reconnecting after fallback writes (recovery sync)
- Initial migration of existing JSON data
- Repeated synchronization without duplicate records (idempotence)
- Updates and deletions during an outage
- Partial synchronization failures and application restarts
- Conflicting updates in MongoDB and JSON (conflict resolution)
- Concurrent writes to fallback JSON database (crash safety)

---

## 🔍 How to Inspect Data in MongoDB Compass

1. Launch **MongoDB Compass**.
2. Connect to:
   ```text
   mongodb://localhost:27017
   ```
3. Select the `pathpilot` database.
4. You will see collections:
   - `users` (Student and Administrator accounts)
   - `profiles` (Student career preferences & academic profile)
   - `careers` (Catalog of 12+ careers with salary, growth, phases)
   - `skills` (55+ skills taxonomy)
   - `resources` (Curated courses, certifications, and labs)
   - `roadmaps` (Phase-by-phase learning milestones)
   - `assessmentQuestions` (Career aptitude quiz)
   - `assessmentSubmissions` (Completed quizzes)
   - `savedItems` (Bookmarked careers and resources)
   - `notifications` & `activityLogs`

---

## 🛡️ Conflict Resolution Strategy

When a record is modified in both MongoDB and the local fallback store during an outage:
1. **Timestamp Comparison (Last-Write-Wins):**
   - The engine checks `updatedAt` / `timestamp` / `savedAt` / `createdAt`.
   - If `JSON timestamp > MongoDB timestamp`: the offline JSON update is applied to MongoDB.
   - If `MongoDB timestamp > JSON timestamp`: the MongoDB update is preserved, and the local JSON store is updated to match MongoDB.
2. **Missing Timestamps:**
   - If a record has no explicit timestamp, the operation timestamp recorded in `sync-journal.json` is used.
   - In ambiguous cases without an offline journal entry, existing MongoDB data is preserved to prevent data loss.
3. **Preservation of Identity:**
   - All document IDs (`id`, `userId`, `name`) are preserved. MongoDB's internal `_id` is never used to overwrite application keys.
