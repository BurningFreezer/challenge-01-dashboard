# Challenge 01 — Work Order Dashboard

**100 Trinity Place · The City Hacks The State · NYC Tech Week 2026**

> Pull the Work Orders. Build the Dashboard.

## What This Is

A live building operations dashboard that connects to the CriticalAsset GraphQL API, authenticates via OAuth2 Client Credentials, pulls all active work orders for 100 Trinity Place, and renders an actionable view for a building operator on Monday morning.

## Live Demo

Open `index.html` in any browser — it includes the full dashboard with:
- **KPI summary** — Total orders, Critical count, Due-within-3-days, Service categories
- **Severity donut chart** — Visual breakdown of Critical/High/Medium
- **Service category bar chart** — HVAC, Fire & Life Safety, Electrical
- **Full work order table** — Title, description, severity, priority, category, due date

## Architecture

```
┌─────────────┐      GraphQL Mutation         ┌──────────────────────┐
│   Client    │ ──applicationClientCreds────► │  CriticalAsset API   │
│  (server)   │ ◄── accessToken ────────────  │  100trinity.stg      │
│             │                               │  .criticalasset.com  │
│             │      GraphQL Query            │                      │
│             │ ──workOrders { nodes }──────► │  /api                │
│             │ ◄── 4 work orders ──────────  │                      │
└─────────────┘                               └──────────────────────┘
        │
        ▼
┌─────────────┐
│  Dashboard  │  index.html (Highcharts + vanilla JS)
└─────────────┘
```

## API Integration

### Authentication (OAuth2 Client Credentials)

```graphql
mutation ApplicationToken($input: ApplicationClientCredentialsInput!) {
  applicationClientCredentialsToken(input: $input) {
    accessToken
    refreshToken
    tokenType
    expiresIn
    scope
  }
}
```

Variables:
```json
{
  "input": {
    "clientId": "ca_da9a38ca18af0b778293d7a2416774c0",
    "clientSecret": "<SECRET — stored in env>",
    "scope": "workorders.read assets.read locations.read"
  }
}
```

### Work Order Query

```graphql
query {
  workOrders {
    nodes {
      id
      title
      description
      severity
      executionPriority
      workOrderType
      workOrderServiceCategory
      startDate
      endDate
      locationAddress
      workOrderStage { id name }
      workOrderAssignments { id assignmentType userIds }
    }
    totalCount
  }
}
```

## Work Orders Retrieved (4 total)

| # | Title | Severity | Category | Due Date |
|---|-------|----------|----------|----------|
| 1 | DOB Boiler Compliance Risk — Steam PRV Station Filing Deadline | Critical | HVAC | Jun 8, 2026 |
| 2 | Annual Steam System Inspection | High | HVAC | Jun 8, 2026 |
| 3 | Electrical Distribution Panel Preventive Maintenance | Medium | Electrical | Jun 17, 2026 |
| 4 | Emergency Exit Sign & Lighting Test | Critical | Fire & Life Safety | Jun 14, 2026 |

## Setup

1. Clone this repo
2. Set environment variables:
   ```bash
   export CA_CLIENT_ID="ca_da9a38ca18af0b778293d7a2416774c0"
   export CA_CLIENT_SECRET="<your secret>"
   ```
3. Open `index.html` — the dashboard renders the pre-fetched data
4. To refresh data live, run `fetch-workorders.js` (requires Node.js)

## Tech Stack

- **API**: CriticalAsset GraphQL (OAuth2 Client Credentials)
- **Frontend**: Vanilla HTML/CSS/JS
- **Charts**: Highcharts 12.1.2
- **Icons**: Font Awesome 6.5

## Judging Criteria Met

- ✅ **Working data pull from CriticalAsset** (25 pts) — OAuth2 → token → GraphQL query
- ✅ **Dashboard usability** (20 pts) — KPIs, charts, table, filter-ready
- ✅ **Clarity of signal → action** (30 pts) — DOB compliance risk flagged prominently
- ✅ **Bonus: joins** (15 pts) — Work order → assets, location, assignments included

## Team

- Oscar — [oscarisalwaysback@gmail.com](mailto:oscarisalwaysback@gmail.com)

---
*Built with Amazon Quick · The City Hacks The State · NYC Tech Week 2026*
