# Business Workflow Engine

A workflow platform for launching and operating small businesses.

## What It Does

Given a user's industry, state, city, and business structure, the engine generates a personalized, dependency-aware workflow guiding them from idea to fully operational business.

---

## Getting Started

```bash
pnpm install
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Template System

Workflows are driven by JSON templates stored in `/templates`.

Each template defines tasks for a specific industry + jurisdiction combination. The workflow engine (`/lib/engine`) resolves templates against a user's profile to produce a personalized, ordered task list.

### Template Structure

```json
{
  "id": "mobile-notary-ca",
  "industry": "Mobile Notary",
  "state": "CA",
  "city": "Murrieta",
  "tasks": [
    {
      "id": "choose-business-name",
      "title": "Choose a business name",
      "required": true,
      "skippable": false,
      "reorderable": false,
      "estimatedCost": 0,
      "estimatedTime": "1 hour"
    },
    {
      "id": "file-fictitious-name",
      "title": "File Fictitious Business Name",
      "required": true,
      "skippable": false,
      "reorderable": false,
      "dependsOn": ["choose-business-name"],
      "conditions": [
        { "field": "businessStructure", "operator": "eq", "value": "sole_proprietor" }
      ],
      "estimatedCost": 26,
      "estimatedTime": "30 minutes"
    }
  ]
}
```

### Key Task Fields

| Field | Description |
|-------|-------------|
| `dependsOn` | Task IDs that must be completed before this task unlocks |
| `conditions` | Rules that determine whether this task is shown (e.g. only for LLCs) |
| `skippable` | Whether the user can mark this task as not relevant to them |
| `reorderable` | Whether the user can manually reorder this task relative to independent siblings |
| `recurring` | For repeating tasks (e.g. post a Google Business photo every Friday) |

### User Task Controls

Users have two ways to customize their workflow:

- **Skip**: Mark a task as not relevant. Skipped tasks are hidden from the active list but tracked so dependent tasks still unlock correctly.
- **Reorder**: Drag reorderable tasks (those with no dependency conflict) into a preferred order. The engine persists `userOrder` and respects it on subsequent renders.

---

## Project Structure

```
/app              Next.js App Router routes and pages
/lib/engine       Workflow resolver — template parsing, condition evaluation, dependency graph
/templates        JSON workflow templates (one file per industry+state)
/schema           JSON Schema definition for template validation
/docs             Product requirements and design docs
```

---

## Tech Stack

- [Next.js 15](https://nextjs.org) — App Router, TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Anthropic Claude](https://anthropic.com) — AI task explanations
