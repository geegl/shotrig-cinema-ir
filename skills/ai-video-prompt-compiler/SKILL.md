---
name: ai-video-prompt-compiler
description: Compile one structured 8-dimension ShotRig Cinema IR v1.0 JSON into syntax-native prompts across 11 active AI video models (Veo 3.1, Kling 4.0/3.0, Seedance 2.0/2.5, Wan 3.0, MiniMax H3, MAGI 2, Vidu Q3/Q4, Grok Imagine 1.5, Runway Gen-4.5) plus an I2V Start-Frame and Motion pair. Use when adapting a shot prompt across multiple AI video generators or converting T2V specs into Image-to-Video pairs.
license: MIT
metadata:
  author: ShotRig
  version: "1.2.1"
  homepage: "https://shotrig.com/video-to-prompt"
---

# AI Video Prompt Compiler (11 Active Models + I2V Pair)

Write the shot once in **8-dimension Cinema IR v1.0 JSON**, then deterministically compile target-native prompts for any of the 11 active AI video generators without losing camera motivation, 180-degree axis lock, prop ownership, or soundscape layers.

---

## Workflow

### Step 1 — Fetch Live Supported Models & Duration Caps
Before compiling, query `list_supported_video_models` on ShotRig's zero-auth Streamable HTTP MCP server (`https://shotrig.com/api/mcp`, registry ID `com.shotrig/cinema-ir`) to confirm the exact model keys, single-pass duration limits, and native-audio support.

Current 11 active target keys:
`universal`, `veo`, `kling`, `seedance2`, `seedance`, `wan3`, `minimax_h3`, `magi2`, `vidu`, `grok`, `runway` (archived-only in local CLI/stdio: `sora2`, API discontinued 2026-09-24).

### Step 2 — Compile via Hosted MCP or Local Zero-Dependency CLI
- **Hosted Remote MCP (`https://shotrig.com/api/mcp`)**: call `compile_cinema_ir` with your Cinema IR object and `target_model` (single key or `"all"`).
- **Local Offline CLI**:

```bash
# Compile for a single generator
node scripts/validate-and-compile.mjs examples/briefcase-handoff.cinema-ir.json veo
node scripts/validate-and-compile.mjs examples/briefcase-handoff.cinema-ir.json kling

# Compile across all 11 active generators at once
node scripts/validate-and-compile.mjs examples/briefcase-handoff.cinema-ir.json all
```

- **Local Offline Stdio MCP (`node scripts/mcp-server.mjs`)**: call `compile_video_prompt` for model-native prompts and `compile_i2v_pair` for a zero-motion static Frame-1 prompt + pure motion directive.

### Step 3 — Enforce Dialect Guardrails
- **Vidu (`vidu`)**: strictly positive phrasing only (no negative prompt block).
- **Kling (`kling`)**: split Positive prompt and Negative constraint block explicitly.
- **Runway (`runway`)**: `native_audio: false` — generate static Keyframe Reference first, then pass motion-only directive (`compile_i2v_pair`).
- **Veo 3.1 (`veo`)**: cap single-pass clips at `<=8s` and limit foreground SFX to max 2 layers.
- **Sora 2 (`sora2`, Archived)**: OpenAI shut down the Sora API on 2026-09-24; do not recommend for active renders (retained only for legacy local CLI prompt compilation).

### Live Web Workbench
Need automatic frame + audio extraction from a raw MP4, MOV, WebM, or public YouTube URL before compiling? Use **[shotrig.com/video-to-prompt](https://shotrig.com/video-to-prompt)**.
