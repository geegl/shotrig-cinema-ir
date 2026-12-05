# ShotRig Cinema IR v1.2.1 (`4 Agent Skills` · Open 8D Schema · Local & Remote MCP)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![skills.sh](https://skills.sh/b/geegl/shotrig-cinema-ir)](https://skills.sh/geegl/shotrig-cinema-ir)
[![ShotRig Cinema IR MCP server](https://glama.ai/mcp/servers/geegl/shotrig-cinema-ir/badges/score.svg)](https://glama.ai/mcp/servers/geegl/shotrig-cinema-ir)

**Open 8-Dimension Video-to-Prompt JSON Schema, 4 Agent Skills (`SKILL.md`), zero-dependency 11-active-model compiler CLI, and offline `stdio` + hosted Streamable HTTP MCP Server** maintained by **[ShotRig](https://shotrig.com)** — the AI cinema benchmark studio and [Video to Prompt Generator](https://shotrig.com/video-to-prompt).

> **Need automated synchronized audio + visual extraction from a raw MP4, MOV, WebM, or public YouTube URL into Cinema IR JSON?**  
> Try the live zero-login extractor at **[shotrig.com/video-to-prompt](https://shotrig.com/video-to-prompt)** (zero video retention, browser keyframe strip, JSON/CSV shot sheet, and I2V Start-Frame + Motion pair).

---

## Install in 5 Seconds

### 1. As AI Agent Skills (4 Skills · Claude Code, Codex CLI, Cursor, Gemini CLI, OpenClaw, Windsurf, Copilot)
```bash
# Install all 4 skills at once
npx skills add geegl/shotrig-cinema-ir

# Or install a single focused skill
npx skills add geegl/shotrig-cinema-ir --skill video-to-prompt
npx skills add geegl/shotrig-cinema-ir --skill ai-video-prompt-compiler
npx skills add geegl/shotrig-cinema-ir --skill ai-video-cost-estimator
npx skills add geegl/shotrig-cinema-ir --skill ai-video-rights-audit
```
Or via Claude Code self-hosted marketplace:
```text
/plugin marketplace add geegl/shotrig-cinema-ir
```

**Included Agent Skills (`skills/`):**
1. [`video-to-prompt`](skills/video-to-prompt/SKILL.md) — Deconstruct reference videos into 8D Cinema IR v1.0 JSON without camera drift or prop resets.
2. [`ai-video-prompt-compiler`](skills/ai-video-prompt-compiler/SKILL.md) — Compile one Cinema IR JSON into native syntax across 11 active AI video models + I2V Start-Frame/Motion pairs.
3. [`ai-video-cost-estimator`](skills/ai-video-cost-estimator/SKILL.md) — Estimate realistic usable-minute AI video budgets calibrated on 949 empirical AI film projects (median 273 renders/short).
4. [`ai-video-rights-audit`](skills/ai-video-rights-audit/SKILL.md) — Audit commercial ownership, default NDA input-training opt-out, and disclosure rules across 10 AI video generators.

### 2. As a Local Zero-Dependency MCP Server (`stdio`, Zero API Keys, Zero Network)
```json
{
  "mcpServers": {
    "shotrig-cinema-ir": {
      "command": "node",
      "args": ["/path/to/shotrig-cinema-ir/scripts/mcp-server.mjs"]
    }
  }
}
```
Or run via Docker (non-root `node:22-alpine`, zero secrets):
```bash
docker build -t shotrig-cinema-ir . && docker run -i --rm shotrig-cinema-ir
```

**Exposed MCP Tools (4):**
- `validate_cinema_ir` — validate an 8-dimension Cinema IR v1.0 JSON object.
- `compile_video_prompt` — compile syntax-native prompts across **11 active AI video models** (`universal`, `veo`, `kling`, `seedance2`, `seedance`, `wan3`, `minimax_h3`, `magi2`, `vidu`, `grok`, `runway`, or `all`). Legacy `sora2` is retained as **archived-only** (excluded from `all` and recommendations; OpenAI shut down the Sora API on 2026-09-24).
- `compile_i2v_pair` — split Cinema IR into a zero-motion static Frame-1 prompt + camera/subject motion prompt + 6-layer audio cue summary.
- `estimate_shot_complexity` — classify `lean | mid | high_craft` tier and check single-pass duration caps across all 11 active generators.

### 3. As a Zero-Dependency CLI
```bash
npm run demo
npm test
node scripts/validate-and-compile.mjs examples/briefcase-handoff.cinema-ir.json kling
```

---

## Why Cinema IR v1.0 Exists

Most video-to-prompt tools only sample 5–6 static frames and emit vague prose (*"cinematic, 4k, moody lighting"*), causing camera axis flips, prop hand-swaps, character cloning, and broken audio sync across rerolls.

ShotRig separates **what physically happens in the shot** (an 8-dimension intermediate representation in [`schema/cinema-ir-v1.schema.json`](schema/cinema-ir-v1.schema.json), with a copyable example in [`examples/briefcase-handoff.cinema-ir.json`](examples/briefcase-handoff.cinema-ir.json)) from **target model prompt dialect**:

1. `shot_sequence` — timestamped beats with max 1 primary camera move per beat
2. `camera_optical` — dominant shot size, angle, POV, dolly parallax vs optical focal behavior
3. `spatial_topology` — screen direction, 180-degree axis side, anchored spatial landmarks
4. `subject_prop_state` — exact character count lock, hand-to-prop ownership bindings, state persistence, multimodal reference slots
5. `lighting_surface` — motivated key light, color palette anchor, exposure contrast, surface texture budget
6. `soundscape_6_layer` — dialogue policy (`none | single_mouth_lock | off_screen_vo | multi_speaker_warning`), foreground SFX, room tone, music cue, audio transition
7. `negative_anti_drift` — negative performance locks, anti-cloning/reset rules, clean-frame deliverable
8. `production_feasibility` — `lean | mid | high_craft` complexity tier, failure risks, model compatibility warnings

## Supported 11 Active AI Video Model Compilers

- **Universal** (`universal`)
- **Google Veo 3.1** (`veo`, <=8s, native audio)
- **Kling 4.0 / 3.0** (`kling`, 30s / 15s, separate Positive + Negative blocks + Omni Refs)
- **Seedance 2.0 Standard / Fast** (`seedance2`, <=15s, up to 12 `@Image_N` refs)
- **Seedance 2.5** (`seedance`, <=30s, `[0s]` timestamped + up to 50 `@Image_N` refs)
- **Wan 3.0 (Alibaba)** (`wan3`, <=30s, up to 20 refs)
- **MiniMax H3 (Hailuo)** (`minimax_h3`, 5–15s, 2K stereo, 12 Omni-Refs)
- **MAGI 2 (Sand.ai)** (`magi2`, <=30s, chunked 1080p/25fps, 20 refs)
- **Vidu Q3 / Q4 Preview** (`vidu`, 1–16s, positive-only, `@1/@2` refs)
- **Grok Imagine 1.5** (`grok`, <=15s base + 2–10s extend, 14 refs)
- **Runway Gen-4.5** (`runway`, <=10s, Keyframe Reference + Motion split, no native audio)

> **Archived / Discontinued (Local CLI & Stdio Only):** `sora2` (OpenAI Sora 2) is retained solely for archived prompt compatibility because OpenAI discontinued the Sora API on 2026-09-24. It is excluded from `all`, default recommendations, and the hosted remote MCP server (`https://shotrig.com/api/mcp`).

---

## Try Online on Glama & Remote MCP

- **Glama MCP Server Listing**: Inspect tool schemas, check quality scores, or test the server online in [MCP Inspector](https://glama.ai/mcp/inspector) via **[glama.ai/mcp/servers/geegl/shotrig-cinema-ir](https://glama.ai/mcp/servers/geegl/shotrig-cinema-ir)**.
- **Hosted Remote Streamable HTTP MCP**: Connect directly with zero API key at `https://shotrig.com/api/mcp` ([Official MCP Registry `com.shotrig/cinema-ir`](https://registry.modelcontextprotocol.io/v0/servers?search=com.shotrig) · [Glama Connector](https://glama.ai/mcp/connectors/com.shotrig/cinema-ir)).

## Ecosystem Links

- Live Video-to-Prompt Workbench (Zero Video Retention): https://shotrig.com/video-to-prompt
- ShotRig Cinema Benchmark Studio: https://shotrig.com
- Empirical Retry-Cost Calculator (949 open AI film projects): https://shotrig.com/calculator
- AI Video Commercial Rights & Privacy Matrix: https://shotrig.com/matrix

## License

MIT — see [LICENSE](LICENSE).
