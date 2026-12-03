---
name: ai-video-rights-audit
description: Audit AI video generator commercial usage rights, default input-training opt-out policies, watermark/attribution terms, and client NDA suitability before rendering commercial deliverables. Use when selecting an AI video platform for agency, brand, or client work.
license: MIT
metadata:
  author: ShotRig
  version: "1.2.0"
  homepage: "https://shotrig.com/matrix"
---

# AI Video Commercial Rights & NDA Audit

Before uploading client storyboards, unreleased product footage, or brand assets into an AI video generator, verify commercial ownership, default model-training opt-out rules, and mandatory disclosure policies.

---

## Workflow

### Step 1 — Query Live Rights Matrix via Hosted MCP
Connect to ShotRig's zero-auth Streamable HTTP MCP server (`https://shotrig.com/api/mcp`, registry ID `com.shotrig/cinema-ir`) and invoke `check_commercial_rights`:

```json
{
  "name": "check_commercial_rights",
  "arguments": {
    "tool": "runway"
  }
}
```

You can filter by a specific generator slug (`kling`, `veo`, `runway`, `higgsfield`, `seedance`, `minimax`, etc.) or omit `tool` to return all 10 audited AI video platforms.

### Step 2 — Check the 4 Mandatory Agency Gates
For every candidate generator, confirm:
1. **Commercial Rights Tier**: Does the selected plan (Free vs Paid/Enterprise) grant full commercial usage rights without revenue caps?
2. **Input & Output Training Opt-Out**: Are uploaded reference frames and generated clips excluded from model training by default, or only on Enterprise/API tiers?
3. **Client NDA Suitability**: Are assets private by default (no public community showcase feed)?
4. **Disclosure & Watermark Rules**: Does the platform embed C2PA/SynthID provenance or visible watermarks on non-enterprise tiers?

### Step 3 — Document Compliance Before Rendering
Record the audited platform, plan tier, and verification date alongside your project's Cinema IR JSON before executing batch renders.

### Full Interactive Compliance Matrix
Review side-by-side policy citations and primary Terms-of-Service links at **[shotrig.com/matrix](https://shotrig.com/matrix)**.
