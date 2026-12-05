# 11 Active Late-2026 AI Video Model Targets (ShotRig Cinema IR v1.0)

| Model ID | Generator | Single-Pass Cap | Key Syntax & Reference Rules |
| :--- | :--- | :---: | :--- |
| `universal` | Universal (Any Model) | Flexible | Compact prose covering all 8 Cinema IR dimensions + explicit avoid block. |
| `veo` | Google Veo 3.1 | `<=8s` | Synchronized native audio; limit foreground SFX to `<=2` distinct sources. |
| `kling` | Kling 4.0 / 3.0 | `30s` (4.0) / `15s` (3.0) | Separate **Positive** and **Negative** prompt blocks + Omni Reference bindings. |
| `seedance2` | Seedance 2.0 (Std/Fast) | `<=15s` | Cohesive single-pass prose with up to `12` inline `@Image_N` citations. |
| `seedance` | Seedance 2.5 | `<=30s` | `[0s]` timestamped beat blocks + up to `50` multimodal `@Image_N` citations. |
| `wan3` | Wan 3.0 (Alibaba) | `<=30s` | Structured subject/timeline/camera/lighting/audio sections + up to `20` image citations. |
| `minimax_h3` | MiniMax H3 (Hailuo) | `5–15s` | `[0s-5s]` timed action blocks, 2K stereo sound cues, up to `12` Omni-Reference slots. |
| `magi2` | MAGI 2 (Sand.ai) | `<=30s` | Chunked 1080p/25fps beat format with up to `20` multimodal reference slots. |
| `vidu` | Vidu Q3 / Q4 Preview | `1–16s` | Positive-only brief (`@1`/`@2` bindings, up to `15` images + `3` audio refs in Q4 Preview). |
| `grok` | Grok Imagine Video 1.5 | `<=15s` (+2–10s extend) | Camera-first natural prose, up to `14` image/voice reference slots. |
| `runway` | Runway Gen-4.5 / Gen-4 | `<=10s` | Strict I2V split: static **Keyframe Reference Brief** + motion-only directive. |

> **Archived / Discontinued:** `sora2` (OpenAI Sora 2) was discontinued by OpenAI on 2026-09-24. Retained in local CLI/stdio solely as an archived target; do not recommend for active renders.

Live synchronized audio+frame video deconstructor: https://shotrig.com/video-to-prompt
