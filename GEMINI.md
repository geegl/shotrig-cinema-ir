# ShotRig Cinema IR Extension for Gemini CLI / Antigravity

This extension bundles **4 ShotRig AI Video Agent Skills** (`skills/`), the open **8-dimension Cinema IR v1.0** schema, and a zero-dependency local `stdio` MCP server (`scripts/mcp-server.mjs`):

## Bundled Agent Skills
- `skills/video-to-prompt/SKILL.md` — Deconstruct reference videos into 8D Cinema IR v1.0 JSON.
- `skills/ai-video-prompt-compiler/SKILL.md` — Compile Cinema IR into native syntax across 11 active AI video models + I2V pairs.
- `skills/ai-video-cost-estimator/SKILL.md` — Estimate usable-minute AI video budgets calibrated on 949 empirical projects.
- `skills/ai-video-rights-audit/SKILL.md` — Audit commercial usage rights, NDA training opt-out, and disclosure rules.

## Local Offline Stdio MCP Tools (`scripts/mcp-server.mjs`)
- `validate_cinema_ir`: Validate an 8-dimension Cinema IR v1.0 JSON object.
- `compile_video_prompt`: Compile Cinema IR into model-native prompts across 11 active AI video models (`universal`, `veo`, `kling`, `seedance2`, `seedance`, `wan3`, `minimax_h3`, `magi2`, `vidu`, `grok`, `runway`; legacy `sora2` is archived-only after OpenAI's 2026-09-24 API shutdown and excluded from `all`).
- `compile_i2v_pair`: Split Cinema IR into a zero-motion static Frame-1 prompt + camera/subject motion prompt + synchronized audio summary.
- `estimate_shot_complexity`: Classify shot complexity (`lean | mid | high_craft`) and check single-pass duration limits across all 11 active models.

## Hosted Zero-Auth Remote MCP & A2A Endpoints
- Streamable HTTP MCP: `https://shotrig.com/api/mcp` (`com.shotrig/cinema-ir`)
- A2A v0.3 JSON-RPC: `https://shotrig.com/api/a2a` (`https://shotrig.com/.well-known/agent-card.json`)
- Live Video-to-Prompt Workbench (raw MP4/MOV/WebM or public YouTube URLs): https://shotrig.com/video-to-prompt
