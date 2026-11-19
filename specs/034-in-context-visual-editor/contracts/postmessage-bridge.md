# Contract: Studio In-Context PostMessage Bridge Protocol

## Protocol Definition: `sitespec:bridge:v1`

All messages exchanged between the Studio parent window and the preview iframe follow this envelope format:

```typescript
export interface StudioBridgeMessage<T = any> {
  source: 'sitespec:canvas' | 'sitespec:studio';
  type: string;
  payload: T;
  timestamp: number;
}
```

---

## 1. Canvas to Studio (Iframe -> Parent Window)

### `sitespec:canvas:ready`
Sent when the preview iframe initializes and the bridge is active.
```json
{
  "source": "sitespec:canvas",
  "type": "sitespec:canvas:ready",
  "payload": {
    "url": "http://localhost:4321/",
    "pageSlug": "home",
    "nodeCount": 6
  },
  "timestamp": 1795033000000
}
```

### `sitespec:canvas:select`
Sent when the user clicks an instrumented component section on the canvas.
```json
{
  "source": "sitespec:canvas",
  "type": "sitespec:canvas:select",
  "payload": {
    "node": {
      "path": ["pages", "home", "sections", 0],
      "id": "hero-1",
      "type": "Hero",
      "variant": "split-image-right",
      "pageSlug": "home"
    },
    "boundingRect": {
      "top": 120,
      "left": 0,
      "width": 1280,
      "height": 480
    },
    "breadcrumbs": [
      { "label": "Pages", "path": "pages" },
      { "label": "Home", "path": "pages.home" },
      { "label": "Hero (hero-1)", "path": "pages.home.sections.0" }
    ]
  },
  "timestamp": 1795033005000
}
```

### `sitespec:canvas:deselect`
Sent when the user clicks empty canvas area or background outside any component.
```json
{
  "source": "sitespec:canvas",
  "type": "sitespec:canvas:deselect",
  "payload": {},
  "timestamp": 1795033010000
}
```

---

## 2. Studio to Canvas (Parent Window -> Iframe)

### `sitespec:studio:highlight`
Sent by Studio to highlight or scroll to a specific node on canvas (e.g. when selected in Studio sidebar).
```json
{
  "source": "sitespec:studio",
  "type": "sitespec:studio:highlight",
  "payload": {
    "nodeId": "hero-1",
    "scrollTo": true
  },
  "timestamp": 1795033015000
}
```

### `sitespec:studio:reload`
Sent by Studio after writing updates to `sitespec.yaml` to trigger canvas live refresh.
```json
{
  "source": "sitespec:studio",
  "type": "sitespec:studio:reload",
  "payload": {
    "soft": true
  },
  "timestamp": 1795033020000
}
```
