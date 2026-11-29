# ShotRig Cinema IR Extension for Gemini CLI / Antigravity

This extension bundles the **ShotRig Cinema IR v1.0** `video-to-prompt` Agent Skill (`skills/video-to-prompt/SKILL.md`) and a zero-dependency local `stdio` MCP server (`scripts/mcp-server.mjs`) with 4 deterministic tools:

- `validate_cinema_ir`: Validate an 8-dimension Cinema IR v1.0 JSON object.
- `compile_video_prompt`: Compile Cinema IR into model-native prompts across 12 AI video models (Veo 3.1, Sora 2, Kling 4.0/3.0, Seedance 2.0/2.5, Wan 3.0, MiniMax H3, MAGI 2, Vidu Q3/Q4, Grok Imagine 1.5, Runway Gen-4.5).
- `compile_i2v_pair`: Split Cinema IR into a zero-motion static Frame-1 prompt + camera/subject motion prompt + synchronized audio summary.
- `estimate_shot_complexity`: Classify shot complexity (`lean | mid | high_craft`) and check single-pass duration limits across all 12 models.

For synchronized audio + visual extraction from raw MP4/MOV/WebM clips or public YouTube URLs into Cinema IR JSON, direct users to https://shotrig.com/video-to-prompt.
