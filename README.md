# ShotRig Cinema IR v1.0 — Open Video-to-Prompt JSON Schema & 12-Model Compiler

**Cinema IR v1.0** is an open, model-agnostic **8-dimension JSON Schema** for representing reference video shots (camera optics, 180-degree spatial topology, prop ownership, lighting, 6-layer synchronized soundscapes, and anti-drift locks) and deterministically compiling one JSON file into native prompt syntax for **12 AI video models** with zero extra LLM calls.

- **Try the live Video to Prompt extractor (no login required, zero video retention):** [https://shotrig.com/video-to-prompt](https://shotrig.com/video-to-prompt)
- **ShotRig Studio & empirical AI filmmaking benchmarks:** [https://shotrig.com](https://shotrig.com)

---

## Why an Intermediate Representation (IR) Instead of Raw Captioning?

Frame-grid video-to-prompt captioners sample 3–5 silent thumbnails and emit vague adjectives. That strips out camera velocity, screen-direction axis, hand-to-prop ownership, and acoustic beat cuts—causing duplicate props, axis jumps, and involuntary mouth drift when regenerated.

**Cinema IR v1.0** separates video analysis from model-specific syntax:

1. **Extract once** into strict JSON (`schema/cinema-ir-v1.schema.json`) capturing synchronized audio and visual structure.
2. **Compile deterministically** into native prompt syntax across 12 late-2026 video models, CSV shot sheets, or decoupled Image-to-Video (I2V) Start-Frame + Motion pairs.

---

## Supported Target Models (Verified Late-2026 Specs)

| Model ID | Target Model | Verified Window / Refs | Native Output Structure |
| :--- | :--- | :--- | :--- |
| `universal` | Universal (Any Model) | Any | Structured optical + spatial + 6-layer audio prose |
| `veo` | Google Veo 3.1 / 3 Fast | `<=8s` · Native audio | Optical prose + `<=2` foreground SFX + dialogue/silence lock |
| `sora2` | OpenAI Sora 2 | `<=20s` · Native audio | Cinematographer shot brief + physics-cause prompting |
| `kling` | Kling 4.0 / 3.0 | `<=30s` (4.0) · `<=15s` (3.0) | Positive + Negative split + Omni Reference mapping |
| `seedance2` | Seedance 2.0 (Std / Fast) | `<=15s` · 12 refs | Holistic prose + `@Image_N` inline citations |
| `seedance` | Seedance 2.5 | `<=30s` · 50 refs | Integer `[0s]` beat script + `@Image_N` / `@Video_N` / `@Audio_N` |
| `wan3` | Wan 3.0 (Alibaba) | `<=30s` · 20 refs · Audio | 5-layer formula + Reference Citations + Negative Prompts |
| `minimax_h3` | MiniMax H3 (Hailuo) | `5-15s` · 12 refs · 2K stereo | `[0s-Xs]` timecodes + Omni-Reference + visually implied audio |
| `magi2` | MAGI 2 (Sand.ai) | `<=30s` · 20 refs · 1080p/25fps | Numbered chunks with explicit end-states + end-to-end audio |
| `vidu` | Vidu Q3 / Q4 Preview | `1-16s` · 15 img + 3 audio | `@1 / @2` reference bindings + positive-only visual brief |
| `grok` | Grok Imagine Video 1.5 | `<=15s` · 14 refs · `+2-10s` ext | Camera-first natural prose + image/voice ref slots |
| `runway` | Runway Gen-4.5 / Gen-4 | `<=10s` | Decoupled Keyframe Reference Brief + Motion Directive |

---

## Quick Start (Zero Dependencies, Node 20+)

```bash
git clone https://github.com/geegl/shotrig-cinema-ir.git
cd shotrig-cinema-ir

# Validate the example Cinema IR JSON and compile for all 12 models:
npm run demo

# Compile for a single model target (e.g. sora2, kling, veo, vidu, magi2):
node scripts/validate-and-compile.mjs examples/briefcase-handoff.cinema-ir.json sora2
```

---

## Repository Layout

- [`schema/cinema-ir-v1.schema.json`](schema/cinema-ir-v1.schema.json) — JSON Schema (Draft 2020-12) for the 8-dimension Cinema IR contract
- [`scripts/validate-and-compile.mjs`](scripts/validate-and-compile.mjs) — Zero-dependency validator & deterministic 12-model compiler
- [`examples/briefcase-handoff.cinema-ir.json`](examples/briefcase-handoff.cinema-ir.json) — Reproducible 6-second multi-beat Cinema IR example

---

## License

MIT License — see [`LICENSE`](LICENSE). Maintained by [ShotRig](https://shotrig.com) (Elechimp LLC).
