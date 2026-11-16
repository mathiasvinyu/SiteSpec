# Quickstart: Studio Project Hub & AI Workspace Orchestrator

## 1. Launching Studio Project Hub

Start Studio pointing to your existing project workspace or create a new one:

```bash
# Open an existing headless workspace
sitespec studio --dir ./my-headless-corp

# Or run studio in the current repository
pnpm studio
```

---

## 2. Zero-Terminal Operations in the UI

1. Open `http://localhost:3456` in your browser.
2. In the top bar, you will see the active project (`my-headless-corp`) with live server pills:
   - 🔴 **Web**: Stopped
   - 🔴 **CMS**: Stopped
3. Click **"▶ Start All Servers"**.
   - Within seconds, pills switch to 🟢 **Web: 4321** and 🟢 **CMS: 3000**.
4. Click **"Preview Web"** to view the live site in the responsive simulator frame (Desktop, Tablet, Mobile).
5. Click **"Open CMS Admin"** to jump directly to Payload CMS (`http://localhost:3000/admin`).

---

## 3. Working with AI Coding Assistants (`CLAUDE.md` & `AGENTS.md`)

When you open any project folder in Claude Code or Antigravity, the root `CLAUDE.md` and `AGENTS.md` instruct the AI:
- Read `sitespec.yaml` before writing code.
- How to add new blocks and components.
- How to trigger builds and validations.
