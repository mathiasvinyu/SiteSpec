# Studio Hub HTTP API Contracts

## Base URL: `http://localhost:3456`

### 1. `GET /api/orchestrator/status`
Returns the status of both web and cms dev servers for the active workspace.

**Response (200 OK):**
```json
{
  "workspaceDir": "/Volumes/Sandbox/SiteSpec/my-headless-corp",
  "projectName": "my-headless-corp",
  "web": {
    "target": "web",
    "state": "running",
    "pid": 32186,
    "port": 4321,
    "url": "http://localhost:4321",
    "uptimeSeconds": 142,
    "recentLogs": [
      "[types] Generated 3ms",
      "astro v4.16.19 ready in 41 ms",
      "Local http://localhost:4321/"
    ]
  },
  "cms": {
    "target": "cms",
    "state": "running",
    "pid": 32197,
    "port": 3000,
    "url": "http://localhost:3000/admin",
    "uptimeSeconds": 140,
    "recentLogs": [
      "Starting Next.js in development mode...",
      "Ready on http://localhost:3000"
    ]
  }
}
```

---

### 2. `POST /api/orchestrator/start`
Starts one or both child development processes.

**Request Body:**
```json
{
  "workspaceDir": "/Volumes/Sandbox/SiteSpec/my-headless-corp",
  "target": "all" // "all" | "web" | "cms"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Servers starting...",
  "web": { "state": "starting", "port": 4321 },
  "cms": { "state": "starting", "port": 3000 }
}
```

---

### 3. `POST /api/orchestrator/stop`
Stops running servers cleanly without orphaned processes.

**Request Body:**
```json
{
  "workspaceDir": "/Volumes/Sandbox/SiteSpec/my-headless-corp",
  "target": "all" // "all" | "web" | "cms"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Servers stopped."
}
```

---

### 4. `POST /api/refine`
Submits a natural language prompt to generate a proposed mutation to `sitespec.yaml`.

**Request Body:**
```json
{
  "workspaceDir": "/Volumes/Sandbox/SiteSpec/my-headless-corp",
  "prompt": "Add a pricing table with 3 tiers (Starter, Pro, Enterprise) to the homepage"
}
```

**Response (200 OK):**
```json
{
  "proposalId": "prop_9f82d1",
  "title": "Add Pricing Table to Homepage",
  "summary": "Appends a 3-tier pricing table block pattern to the index route.",
  "impactedRoutes": ["/"],
  "impactedBlocks": ["pricing-table"],
  "proposedSpec": { "site": { "name": "..." } }
}
```
