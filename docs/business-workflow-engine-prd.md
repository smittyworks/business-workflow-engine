# Business Workflow Engine

_A workflow platform for launching and operating small businesses._

## Overview

Starting a small business is surprisingly fragmented.

An entrepreneur typically needs to figure out:

- Legal formation
- Licenses and permits
- Insurance
- Banking
- Taxes
- Website
- Marketing
- SEO
- Reviews
- Payments
- Accounting
- Industry-specific requirements

Today this information is scattered across government sites, Reddit, YouTube, ChatGPT, blogs, and random checklists.

The goal of this application is to provide a personalized, dependency-aware workflow that guides entrepreneurs from idea to fully operational business.

---

# Core Idea

The platform is driven by **workflow templates**.

Each template defines:

- tasks
- dependencies
- conditions
- explanations
- resources
- estimated costs
- estimated time
- jurisdiction-specific variations

Examples:

- Mobile Notary (California)
- Mobile Notary (Texas)
- Pressure Washing
- Lawn Care
- Cleaning Service
- Handyman
- Realtor
- Photographer
- HVAC
- CPA
- Food Truck

---

# User Flow

## Step 1

Choose:

- Industry
- State
- City
- County
- Business structure

Example

Industry:
Mobile Notary

State:
California

City:
Murrieta

Business:
Sole Proprietor

---

## Step 2

The engine generates a workflow.

Example:

✓ Choose business name

↓

Register domain

↓

Build website

↓

Take California Notary Course

↓

Pass State Exam

↓

Receive Commission

↓

File Fictitious Business Name

↓

Publish Newspaper Notice

↓

Apply for Murrieta Business License

↓

Open Business Bank Account

↓

Set up Google Business Profile

↓

Create Yelp Listing

↓

Join Thumbtack

↓

Accept First Customer

---

# Dependencies

Tasks unlock automatically.

Example

```
Website
    ↓
Google Business Profile
    ↓
Bing Places
    ↓
Apple Business Connect
```

Example

```
Pass State Exam
    ↓
Receive Commission
    ↓
Order Seal
    ↓
Begin Accepting Clients
```

---

# Task Model

Each task contains:

```json
{
  "id": "google-business",
  "title": "Create Google Business Profile",
  "required": true,
  "skippable": true,
  "reorderable": false,
  "estimatedCost": 0,
  "estimatedTime": "20 minutes",
  "description": "...",
  "why": "...",
  "dependsOn": ["website"],
  "links": [],
  "resources": [],
  "notes": []
}
```

---

# User Task Controls

Users are not locked into the generated workflow. They have two ways to customize it:

## Skip

Any task marked `skippable: true` can be dismissed by the user as "not relevant to me."

- Skipped tasks are hidden from the active task list
- They are still tracked internally so dependent tasks can unlock correctly
- Users can un-skip a task at any time

Example: A user who already has a website can skip the "Build website" task without breaking the dependency chain for Google Business Profile.

## Reorder

Tasks marked `reorderable: true` can be dragged into a custom order by the user, as long as doing so does not violate a dependency.

- Tasks with unmet dependencies cannot be moved before their prerequisites
- The engine persists the user's preferred order (`userOrder`) and respects it on all subsequent renders
- Template authors control which tasks are reorderable (e.g., marketing tasks may be freely reorderable, but legal/licensing tasks typically are not)

Example: A user may prefer to set up their Google Business Profile before building their website — if there is no dependency between them, the engine allows this.

---

# Conditional Tasks

Example:

If user chooses LLC

show:

- Articles of Organization
- Operating Agreement

Else

show:

- Fictitious Business Name

---

Example

If accepts credit cards

show:

- Square
- Stripe

Else

hide those tasks.

---

# Location Awareness

The engine knows where the user is located.

Example:

Murrieta

↓

Suggest:

Murrieta Business License

↓

Temecula

↓

Suggest:

Temecula Business License

↓

Winchester

↓

No city license
Check Riverside County requirements

---

# Costs

Each task includes estimated costs.

Example

| Task             | Cost     |
| ---------------- | -------- |
| Notary Course    | $99      |
| State Exam       | $40      |
| Commission       | $15      |
| Bond             | $38      |
| E&O Insurance    | $45      |
| Website Domain   | $12/year |
| Business License | varies   |
| Google Business  | Free     |

Dashboard:

Estimated startup cost

$425

Completed

$312

Remaining

$113

---

# Timeline

Example

Week 1

✓ Choose name

✓ Domain

✓ Website

Week 2

✓ Training

✓ Exam

Week 3

Waiting for Commission

Week 4

Build SEO

Week 5

Google Business

Week 6

Marketing

---

# Marketing Module

Track every marketing channel.

Example

Google Business

Status:
Verified

Reviews:
4

Calls:
12

Photos:
18

---

Website

Pages:
14

SEO score

---

Facebook

Groups joined

Merchant Mondays

Last post

---

Thumbtack

Leads

Cost

Conversions

---

Yelp

Profile complete

---

# Lead Tracker

Every lead asks:

How did they find you?

Possible answers:

- Google Maps
- Website
- Yelp
- Bing
- Facebook
- Thumbtack
- Referral
- Other

Dashboard

| Source    | Leads | Customers |
| --------- | ----- | --------- |
| Google    | 18    | 10        |
| Website   | 8     | 6         |
| Facebook  | 5     | 4         |
| Thumbtack | 7     | 2         |

---

# Workflow Engine

Tasks support:

- dependencies
- optional tasks
- required tasks
- recurring tasks
- reminders
- due dates

Example

```
Upload new Google Business photo

Repeat:
Every Friday
```

---

# Document Storage

Store:

- licenses
- insurance
- bonds
- certificates
- permits

Track expiration dates.

---

# AI Assistant

Each task includes AI help.

Example

Apply for Murrieta Business License

AI can explain:

- why it is needed
- what information to provide
- common mistakes

---

# Community Templates

Users can publish templates.

Examples

California Mobile Notary

California Realtor

Florida Pressure Washing

Texas Electrician

Ohio Cleaning Business

Templates can be:

- versioned
- rated
- forked
- improved

---

# Marketplace

Professionals can publish premium workflows.

Example

"Complete California Mobile Notary"

Includes:

- SEO checklist
- Google Business optimization
- Business cards
- Review strategy
- Pricing guide

---

# Template Format

Templates are plain JSON.

Example

```json
{
  "industry": "Mobile Notary",
  "state": "CA",
  "tasks": [
    ...
  ]
}
```

Could eventually support:

- YAML
- JSON
- visual editor

---

# Long-Term Vision

Become the "GitHub for Business Workflows."

Instead of searching the web for dozens of articles, users simply choose a workflow and are guided step-by-step through launching and growing their business.

The community contributes industry-specific templates while AI personalizes them based on the user's location, business structure, goals, and progress.

The platform evolves from a checklist into an operating system for small businesses.
