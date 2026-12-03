---
name: ai-video-cost-estimator
description: Estimate realistic AI video production budgets per usable finished minute, including retry multipliers, credit burn, and HITL directing labor calibrated on 949 open AI film projects (median 273 renders per short). Use when quoting AI short films, commercials, or trailers, or comparing production tiers before rendering.
license: MIT
metadata:
  author: ShotRig
  version: "1.2.0"
  homepage: "https://shotrig.com/calculator"
---

# AI Video Usable-Minute Cost Estimator

Stop quoting AI video projects from raw per-second API pricing. Real AI cinema production fails on character drift, lip-sync, and continuity rerolls — across **949 open AI film projects** indexed by ShotRig, the empirical median is **273 renders per finished short** (median **4,837 credits**).

---

## Workflow

### Step 1 — Classify the Production Complexity Tier
Choose the tier that matches the shot density and continuity constraints:

- **`lean_narrative`**: Talking heads, static/slow ambient shots, minimal prop interaction, low continuity risk.
- **`mid_complexity_short`**: Multi-shot narrative with consistent protagonist, dialogue/lip-sync beats, and moderate camera motion.
- **`high_craft_action_vfx`**: Fast physics, multi-character choreography, strict prop continuity, VFX, and multi-pass compositing.

### Step 2 — Run Deterministic Cost Estimation via Hosted MCP
Connect to ShotRig's zero-auth Streamable HTTP MCP server (`https://shotrig.com/api/mcp`, registry ID `com.shotrig/cinema-ir`) and invoke `estimate_usable_minute_cost`:

```json
{
  "name": "estimate_usable_minute_cost",
  "arguments": {
    "tier": "mid_complexity_short",
    "finished_minutes": 2
  }
}
```

The tool returns:
- Empirical cohort metadata (`sample_size_projects`, median renders/credits).
- Expected retry multiplier and raw generated seconds needed per usable minute.
- Compute spend vs Human-in-the-Loop (HITL) directing/editing hours breakdown.

### Step 3 — Cross-Check Shot Complexity Locally
If you already have an 8D Cinema IR JSON file, run the offline complexity check first via `node scripts/mcp-server.mjs` (`estimate_shot_complexity`) to verify whether your shot crosses single-pass duration limits (which multiplies retry burn).

### Interactive Web Calculator
Explore live interactive sliders, sensitivity ranges, and full empirical cohort methodology at **[shotrig.com/calculator](https://shotrig.com/calculator)**.
