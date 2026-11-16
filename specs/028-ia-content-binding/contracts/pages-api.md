# API Contract: Payload CMS Pages REST API & Astro Binding

## Base URL: `http://localhost:3000/api`

### 1. `GET /api/pages?where[slug][equals]={slug}`
Used by Astro to retrieve page document and layout blocks.

**Response (200 OK):**
```json
{
  "docs": [
    {
      "id": "67375a02e4b0a1d48c901234",
      "title": "Industrial Decarbonization & Thermal Engineering",
      "slug": "home",
      "meta": {
        "description": "Veridian Peak Advisory engineers capital-grade waste heat recovery..."
      },
      "layout": [
        {
          "blockType": "hero",
          "overline": "Strategic Advisory & Capital Architecture",
          "headline": "Engineering Profitable Decarbonization and Energy Resilience",
          "subheadline": "We guide industrial leaders through complex sustainability mandates...",
          "primaryCta": {
            "label": "Schedule a Strategic Consultation",
            "url": "/contact"
          },
          "variant": "editorial-asymmetric"
        },
        {
          "blockType": "stats",
          "overline": "Track Record",
          "headline": "Measurable Enterprise Impact",
          "items": [
            { "value": "1.4M+", "label": "Tonnes CO2e Abated", "context": "Across 85 manufacturing facilities" }
          ]
        }
      ]
    }
  ],
  "totalDocs": 1,
  "limit": 1
}
```
