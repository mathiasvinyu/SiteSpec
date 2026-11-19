# Contract: Studio AI Copilot HTTP API

## Base Path
All endpoints are hosted on the Studio server (`http://localhost:8979/api/studio/copilot/...`).

---

## 1. POST `/api/studio/copilot/chat`
Processes natural language prompt, evaluates against the active `sitespec.yaml` schema, and returns a conversational response with an optional structured change proposal.

### Request
```json
{
  "message": "Add a 3-tier pricing table above the FAQ section on the home page",
  "pageSlug": "home",
  "workspaceDir": "/path/to/project"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "message": {
    "id": "msg_1795033500",
    "sender": "assistant",
    "text": "I've synthesized a standard 3-tier Pricing Table with Starter, Pro, and Enterprise tiers for your home page.",
    "timestamp": 1795033500000,
    "quickActions": [
      "Highlight the Pro tier",
      "Switch to annual billing discount",
      "Add feature comparison matrix"
    ],
    "proposal": {
      "proposalId": "prop_12345",
      "title": "Add 3-Tier Pricing Table",
      "explanation": "Inserts PricingTable section into pages.home.sections at index 1",
      "operation": "add_section",
      "targetPath": ["pages", "home", "sections"],
      "patchValue": {
        "id": "pricing-1",
        "type": "PricingTable",
        "variant": "card-highlight-tier",
        "content": {
          "title": "Transparent Pricing",
          "tiers": [
            { "name": "Starter", "price": "$29/mo", "features": ["Core Access"] },
            { "name": "Pro", "price": "$79/mo", "featured": true, "features": ["All Starter", "Priority Support"] },
            { "name": "Enterprise", "price": "Custom", "features": ["Dedicated Account", "SLA"] }
          ]
        }
      },
      "beforeYaml": "# (sections without pricing)",
      "afterYaml": "# (sections with pricing)",
      "diffLines": [
        { "type": "add", "content": "+   - id: pricing-1" },
        { "type": "add", "content": "+     type: PricingTable" }
      ]
    }
  }
}
```

---

## 2. POST `/api/studio/copilot/apply`
Applies an accepted change proposal into `sitespec.yaml` non-destructively and triggers live canvas refresh.

### Request
```json
{
  "workspaceDir": "/path/to/project",
  "proposalId": "prop_12345",
  "proposal": {
    "operation": "add_section",
    "targetPath": ["pages", "home", "sections"],
    "patchValue": {
      "id": "pricing-1",
      "type": "PricingTable"
    }
  }
}
```

### Response (200 OK)
```json
{
  "success": true,
  "appliedPath": "pages.home.sections.1",
  "contentHash": "a1b2c3d4..."
}
```
