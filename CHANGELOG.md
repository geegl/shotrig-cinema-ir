# Changelog

All notable changes to `shotrig-cinema-ir` (`com.shotrig/cinema-ir`) are documented in this file.

## [1.2.0] - 2026-12-03

### Added
- Expanded from 1 Agent Skill to **4 non-overlapping Agent Skills** under `skills/`:
  - `video-to-prompt` — 8-dimension Cinema IR v1.0 reference-video deconstruction workflow
  - `ai-video-prompt-compiler` — deterministic 12-model prompt compiler + I2V Start-Frame/Motion pair workflow
  - `ai-video-cost-estimator` — usable-minute AI video budget estimation calibrated on 949 empirical projects
  - `ai-video-rights-audit` — commercial rights, default NDA training opt-out, and disclosure matrix audit
- Added `CHANGELOG.md` and `CITATION.cff` for reproducible release tracking and academic/benchmark citation.
- Registered all 4 skills across `plugin.json`, `.cursor-plugin/plugin.json`, `.codex-plugin/plugin.json`, `.claude-plugin/plugin.json`, and updated `GEMINI.md` / `gemini-extension.json`.
- Paired with live machine-discovery endpoints on `shotrig.com`:
  - `https://shotrig.com/.well-known/agent-card.json` (A2A v0.3)
  - `https://shotrig.com/.well-known/mcp/server-card.json` (MCP Server Card)

### Changed
- Updated empirical baseline references in `skills/video-to-prompt/SKILL.md` from `615 projects / median 267 renders` to live `949 projects / median 273 renders`.
- Removed `?utm_*` query parameters from `skills/video-to-prompt/SKILL.md` in favor of clean canonical URLs.
- Documented the hosted zero-auth Streamable HTTP MCP endpoint (`https://shotrig.com/api/mcp`) alongside the offline `stdio` MCP server (`scripts/mcp-server.mjs`).

## [1.1.0] - 2026-11-30

### Added
- Published `com.shotrig/cinema-ir` to the Official MCP Registry (`server.json`) with hosted Streamable HTTP remote endpoint `https://shotrig.com/api/mcp`.
- Added Glama verification metadata (`glama.json`), non-root `Dockerfile`, and Glama quality badge.
- Added cross-platform agent manifests (`.claude-plugin/`, `.cursor-plugin/`, `.codex-plugin/`, `gemini-extension.json`).

## [1.0.0] - 2026-11-29

### Added
- Initial open release of the 8-dimension ShotRig Cinema IR v1.0 JSON Schema (`schema/cinema-ir.v1.schema.json`).
- Zero-dependency 12-model CLI compiler (`scripts/validate-and-compile.mjs`) and offline `stdio` MCP server (`scripts/mcp-server.mjs`).
- Initial `video-to-prompt` Agent Skill (`skills/video-to-prompt/SKILL.md`) and smoke test suite (`scripts/smoke-test.mjs`).
