#!/usr/bin/env node
/**
 * ShotRig Cinema IR v1.0 — Zero-Dependency Validator & 11-Active-Model Deterministic Compiler
 * (+ archived Sora 2 prompt compilation for legacy reference only; OpenAI shut down Sora API on 2026-09-24)
 * Spec & live zero-login Video to Prompt tool: https://shotrig.com/video-to-prompt
 *
 * Usage:
 *   node scripts/validate-and-compile.mjs examples/briefcase-handoff.cinema-ir.json [model]
 *   Active models: all | universal | veo | kling | seedance2 | seedance | wan3 | minimax_h3 | magi2 | vidu | grok | runway
 *   Archived only: sora2 (excluded from "all" and recommendations)
 */
import fs from 'node:fs';
import path from 'node:path';

export const TARGET_MODELS = [
  'universal',
  'veo',
  'kling',
  'seedance2',
  'seedance',
  'wan3',
  'minimax_h3',
  'magi2',
  'vidu',
  'grok',
  'runway',
];

export const ARCHIVED_MODELS = ['sora2'];
export const ALL_COMPILABLE_MODELS = [...TARGET_MODELS, ...ARCHIVED_MODELS];

export function validateCinemaIR(ir) {
  const errors = [];
  const requiredTop = [
    'title',
    'duration_sec',
    'aspect_ratio',
    'shot_sequence',
    'camera_optical',
    'spatial_topology',
    'subject_prop_state',
    'lighting_surface',
    'soundscape_6_layer',
    'negative_anti_drift',
    'production_feasibility',
  ];
  for (const key of requiredTop) {
    if (ir == null || typeof ir !== 'object' || !(key in ir)) {
      errors.push(`Missing required top-level field: ${key}`);
    }
  }
  if (!Array.isArray(ir?.shot_sequence) || ir.shot_sequence.length === 0) {
    errors.push('shot_sequence must be a non-empty array of CinemaBeat objects');
  }
  if (typeof ir?.duration_sec !== 'number' || ir.duration_sec <= 0) {
    errors.push('duration_sec must be a positive number');
  }
  if (typeof ir?.aspect_ratio !== 'string' || !/^[0-9]+:[0-9]+$/.test(ir.aspect_ratio)) {
    errors.push('aspect_ratio must match W:H (e.g., 16:9, 9:16, 21:9)');
  }
  const validPolicies = new Set(['none', 'single_mouth_lock', 'off_screen_vo', 'multi_speaker_warning']);
  if (!validPolicies.has(ir?.soundscape_6_layer?.dialogue_policy)) {
    errors.push('soundscape_6_layer.dialogue_policy must be one of none|single_mouth_lock|off_screen_vo|multi_speaker_warning');
  }
  return errors;
}

export function compileCinemaIRForModel(ir, model) {
  const beatsText = ir.shot_sequence
    .map((b) => `[${b.time_range} · ${b.shot_size}] ${b.camera_motion}. ${b.primary_action} (${b.transition_out})`)
    .join(' ');
  const negativeBlock = [
    ...(ir.negative_anti_drift.character_restraints || []),
    ...(ir.negative_anti_drift.anti_cloning_and_reset || []),
    ir.negative_anti_drift.clean_frame_deliverable,
    ...(ir.negative_anti_drift.style_exclusions || []),
  ]
    .filter(Boolean)
    .join('; ');
  const stateLocks = [
    ir.subject_prop_state.character_count_lock,
    ...(ir.subject_prop_state.ownership_bindings || []),
    ...(ir.subject_prop_state.state_variants || []),
  ]
    .filter(Boolean)
    .join('. ');
  const slots = ir.subject_prop_state.asset_slot_map || [];
  const warnings = [...(ir.production_feasibility.boundary_warnings || [])];
  const sfx = (ir.soundscape_6_layer.foreground_sfx || []).slice(0, 2);
  const audioSummary = `Audio — Dialogue: ${ir.soundscape_6_layer.dialogue_policy}. Foreground SFX: ${sfx.join('; ') || 'none'}. Room tone: ${ir.soundscape_6_layer.room_tone_ambience}. Music: ${ir.soundscape_6_layer.music_cue}.`;

  switch (model) {
    case 'universal':
      return {
        model,
        label: 'Universal (Any Model)',
        prompt: `${ir.aspect_ratio} shot (${ir.duration_sec}s). ${beatsText} Camera & optics: ${ir.camera_optical.shot_size_dominant}, ${ir.camera_optical.angle}, ${ir.camera_optical.optical_behavior}; ${ir.camera_optical.camera_motion_rule}. Spatial axis: ${ir.spatial_topology.screen_direction} (${ir.spatial_topology.axis_side}). Subject & prop continuity: ${stateLocks}. Lighting & texture: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}; ${ir.lighting_surface.surface_texture_budget}. ${audioSummary} Avoid: ${negativeBlock}.`,
        warnings,
      };
    case 'veo': {
      if (ir.duration_sec > 8) warnings.push('Google Veo 3.1 performs most reliably at <=8s per pass.');
      if ((ir.soundscape_6_layer.foreground_sfx || []).length > 2) warnings.push('Trim foreground SFX to <=2 sources.');
      return {
        model,
        label: 'Google Veo 3.1',
        prompt: `${ir.aspect_ratio} synchronized cinema shot. ${beatsText} Camera & optics: ${ir.camera_optical.optical_behavior}, ${ir.camera_optical.camera_motion_rule}. Continuity: ${stateLocks}. Lighting & color: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}. ${audioSummary} Restraints: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'sora2': {
      warnings.unshift(
        'ARCHIVED MODEL (API shut down 2026-09-24): Retained for legacy prompt reference only. Do not recommend for new renders; use Veo 3.1, Kling 4.0, Seedance 2.5, or Wan 3.0.',
      );
      if (ir.duration_sec > 20) warnings.push('OpenAI Sora 2 capped single clips at <=20s.');
      const physicalFlow = ir.shot_sequence
        .map((b) => `${b.time_range}: ${b.camera_motion}; physical action and cause-effect: ${b.primary_action}, resolving into ${b.transition_out}.`)
        .join(' ');
      return {
        model,
        label: 'OpenAI Sora 2 (Archived — API shut down 2026-09-24)',
        archived: true,
        prompt: `Cinematographer Shot Brief (${ir.aspect_ratio}, ${Math.min(ir.duration_sec, 20)}s, OpenAI Sora 2 [Archived]).\nSubject & Continuity: ${stateLocks}.\nAction & Physical Causality: ${physicalFlow}\nEnvironment & Landmarks: ${(ir.spatial_topology.spatial_landmarks || []).join('; ')}; ${ir.spatial_topology.screen_direction} (${ir.spatial_topology.axis_side}).\nCamera & Lens: ${ir.camera_optical.shot_size_dominant}, ${ir.camera_optical.angle}, ${ir.camera_optical.optical_behavior}; ${ir.camera_optical.camera_motion_rule}.\nLighting & Synchronized Sound: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}. ${audioSummary}\nClean-Frame Guardrails: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'kling': {
      if (ir.duration_sec > 30) warnings.push('Kling 4.0 caps single-pass renders at 30s (Kling 3.0 <=15s).');
      else if (ir.duration_sec > 15) warnings.push('Use Kling 4.0 (3-30s) rather than Kling 3.0 (<=15s).');
      const omni = slots.length ? `Omni Reference (${slots.length} refs): ${slots.join(' | ')}. ` : '';
      return {
        model,
        label: 'Kling 4.0 / 3.0',
        prompt: `${ir.aspect_ratio} shot sequence (${ir.duration_sec}s). ${omni}Subject & continuity: ${stateLocks}. Action timeline: ${beatsText}. Camera path: ${ir.camera_optical.shot_size_dominant}, ${ir.camera_optical.angle}, ${ir.camera_optical.camera_motion_rule}. Spatial landmarks: ${(ir.spatial_topology.spatial_landmarks || []).join('; ')}. Lighting & surface: ${ir.lighting_surface.key_light_motivation}, ${ir.lighting_surface.surface_texture_budget}. ${audioSummary}`,
        negativePrompt: negativeBlock,
        warnings,
      };
    }
    case 'seedance2': {
      if (ir.duration_sec > 15) warnings.push('Seedance 2.0 caps single passes at <=15s.');
      const refs = slots.slice(0, 12).map((s, i) => `@Image_${i + 1}: ${s}`).join(' | ');
      const header = refs ? `Reference Slots (${Math.min(slots.length, 12)}/12): ${refs}.\n\n` : '';
      const flow = ir.shot_sequence.map((b) => `${b.camera_motion} as ${b.primary_action}`).join('; then ');
      return {
        model,
        label: 'Seedance 2.0 (Standard / Fast)',
        prompt: `${header}${ir.aspect_ratio} cohesive cinematic shot (${Math.min(ir.duration_sec, 15)}s, Seedance 2.0). ${flow}. Optics & direction: ${ir.camera_optical.optical_behavior}; ${ir.spatial_topology.screen_direction}. Continuity: ${stateLocks}. Lighting: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}. ${audioSummary} Strict inline locks: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'seedance': {
      if (ir.duration_sec > 30) warnings.push('Seedance 2.5 caps single passes at <=30s.');
      let cursor = 0;
      const timed = ir.shot_sequence
        .map((b) => {
          const tag = `[${cursor}s]`;
          cursor += Math.max(1, Math.round(b.duration_sec));
          return `${tag} ${b.shot_size}, ${b.camera_motion}. ${b.primary_action} (${b.transition_out}).`;
        })
        .join('\n');
      const refs = slots.slice(0, 50).map((s, i) => `@Image_${i + 1}: ${s}`).join(' | ');
      const header = refs ? `Multimodal Refs (${Math.min(slots.length, 50)}/50): ${refs}.\n` : '';
      return {
        model,
        label: 'Seedance 2.5',
        prompt: `Create a ${Math.min(ir.duration_sec, 30)}-second ${ir.aspect_ratio} cinematic sequence.\n${header}${timed}\nGlobal Optics & Axis: ${ir.camera_optical.optical_behavior}; ${ir.spatial_topology.screen_direction}.\nGlobal Continuity: ${stateLocks}.\nLighting & Audio: ${ir.lighting_surface.key_light_motivation}. ${audioSummary}\nGlobal Constraints: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'wan3': {
      if (ir.duration_sec > 30) warnings.push('Wan 3.0 caps single-pass generation at 30s.');
      const refs = slots.length ? `Reference Citation (${Math.min(slots.length, 20)}/20): ${slots.slice(0, 20).map((s, i) => `Image ${i + 1}: ${s}`).join(' | ')}.\n` : '';
      return {
        model,
        label: 'Wan 3.0 (Alibaba)',
        prompt: `${refs}Subject & Details (${ir.aspect_ratio}, ${ir.duration_sec}s): ${stateLocks}.\nAction & Timeline: ${beatsText}\nCamera Movement: ${ir.camera_optical.shot_size_dominant}, ${ir.camera_optical.angle}, ${ir.camera_optical.camera_motion_rule}.\nLighting & Atmosphere: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}.\nNative Audio Cues: ${sfx.join(', ') || 'physical foley'}; ${ir.soundscape_6_layer.room_tone_ambience}; dialogue: ${ir.soundscape_6_layer.dialogue_policy}.\nNegative Prompts: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'minimax_h3': {
      if (ir.duration_sec > 15) warnings.push('MiniMax H3 generates 5-15s single-pass clips at up to 2K stereo.');
      let cursor = 0;
      const blocks = ir.shot_sequence
        .map((b) => {
          const start = cursor;
          const end = start + Math.max(1, Math.round(b.duration_sec));
          cursor = end;
          return `[${start}s-${end}s] ${b.shot_size}, ${b.camera_motion}. ${b.primary_action} (${b.transition_out}).`;
        })
        .join(' ');
      const refs = slots.length ? `Omni-Reference (${Math.min(slots.length, 12)}/12): ${slots.slice(0, 12).join(' | ')}. ` : '';
      return {
        model,
        label: 'MiniMax H3 (Hailuo)',
        prompt: `${ir.aspect_ratio} 2K cinematic clip (${Math.min(ir.duration_sec, 15)}s, MiniMax H3). ${refs}${blocks} Subject lock: ${stateLocks}. Lighting: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}. Sound-producing action & stereo ambience: ${sfx.join(', ') || 'subtle foley'}, ${ir.soundscape_6_layer.room_tone_ambience}. Constraints: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'magi2': {
      if (ir.duration_sec > 30) warnings.push('MAGI 2 supports up to 30s single-pass 1080p/25fps.');
      const refs = slots.length ? `Multimodal Refs (${Math.min(slots.length, 20)}/20): ${slots.slice(0, 20).join(' | ')}.\n` : '';
      const chunks = ir.shot_sequence
        .map((b) => `Chunk ${b.beat_index} (${b.time_range}, ${b.duration_sec}s): ${b.shot_size}, ${b.camera_motion}. Action: ${b.primary_action}. End state: ${b.transition_out}.`)
        .join('\n');
      return {
        model,
        label: 'MAGI 2 (Sand.ai)',
        prompt: `${ir.title} (${ir.aspect_ratio}, ${ir.duration_sec}s total, 1080p/25fps)\n${refs}${chunks}\nSpatial & State Locks: ${ir.spatial_topology.axis_side}; ${stateLocks}.\nSynchronized Audio: ${audioSummary}\nExclusions: ${negativeBlock}.`,
        warnings,
      };
    }
    case 'vidu': {
      if (ir.duration_sec > 16) warnings.push('Vidu Q3 / Q4 Preview supports 1-16s single-pass clips.');
      const refs = slots.length
        ? `Reference Bindings (${Math.min(slots.length, 15)}/15 images, up to 3 audio refs in Q4 Preview): ${slots.slice(0, 15).map((s, i) => `@${i + 1} ${s}`).join(' | ')}.\n`
        : '';
      const timeline = ir.shot_sequence.map((b) => `${b.time_range}: ${b.shot_size}, ${b.primary_action} (ends on ${b.transition_out}).`).join(' ');
      return {
        model,
        label: 'Vidu Q3 / Q4 Preview',
        prompt: `${refs}${ir.aspect_ratio} shot (${Math.min(ir.duration_sec, 16)}s, Vidu Q3 / Q4 Preview). Positive visual brief: ${stateLocks}. Single camera move: ${ir.camera_optical.camera_motion_rule}. Action: ${timeline} Lighting: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}. Audio & lip-sync: ${ir.soundscape_6_layer.dialogue_policy}; SFX: ${sfx.join(', ') || 'natural ambience'}.`,
        warnings,
      };
    }
    case 'grok': {
      if (ir.duration_sec > 15) warnings.push('Grok Imagine Video 1.5 caps base clips at 15s; extend in 2-10s increments (default 6s).');
      const refs = slots.length ? `Reference Slots (${Math.min(slots.length, 14)}/14 images + voice refs): ${slots.slice(0, 14).join(' | ')}. ` : '';
      const flow = ir.shot_sequence.map((b) => `${b.time_range}: ${b.primary_action.replace(/\.$/, '')}`).join('. ');
      return {
        model,
        label: 'Grok Imagine Video 1.5',
        prompt: `${refs}${ir.camera_optical.camera_motion_rule}, ${ir.camera_optical.shot_size_dominant} at ${ir.camera_optical.angle}, framing ${stateLocks}. ${flow}. ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}. Audio: ${ir.soundscape_6_layer.room_tone_ambience}, ${sfx.join(', ') || 'natural foley'}. Clean frame, avoid ${negativeBlock}.`,
        warnings,
      };
    }
    case 'runway': {
      if (ir.duration_sec > 10) warnings.push('Runway Gen-4.5 / Gen-4 native takes peak around 10s.');
      const keyframeNote = `Keyframe Reference Brief: ${ir.aspect_ratio}, ${ir.camera_optical.shot_size_dominant}, ${ir.camera_optical.angle}. ${stateLocks}. Lighting: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}.`;
      const motion = ir.shot_sequence.map((b) => `${b.time_range}: ${b.camera_motion} — ${b.primary_action}`).join(' ');
      return {
        model,
        label: 'Runway Gen-4.5 / Gen-4',
        prompt: `Motion & Camera Directive (use with Keyframe Reference): ${motion} Keep ${ir.spatial_topology.screen_direction}. Avoid: ${negativeBlock}.`,
        keyframeNote,
        warnings,
      };
    }
    default:
      throw new Error(`Unknown model: ${model}`);
  }
}

export function compileI2VPair(ir) {
  const firstBeat = ir.shot_sequence[0];
  const stateLocks = [
    ir.subject_prop_state.character_count_lock,
    ...(ir.subject_prop_state.ownership_bindings || []),
    ...(ir.subject_prop_state.state_variants || []),
  ]
    .filter(Boolean)
    .join('. ');
  const landmarks = (ir.spatial_topology.spatial_landmarks || []).join(', ');
  const startFramePrompt = `Static frame-1 cinema still (${ir.aspect_ratio}), zero motion blur. ${firstBeat?.shot_size || ir.camera_optical.shot_size_dominant}, ${ir.camera_optical.angle}, ${ir.camera_optical.optical_behavior}. ${stateLocks}. Setting landmarks: ${landmarks || ir.spatial_topology.screen_direction}. Lighting & texture: ${ir.lighting_surface.key_light_motivation}; ${ir.lighting_surface.color_palette_anchor}; ${ir.lighting_surface.surface_texture_budget}. Clean frame: ${ir.negative_anti_drift.clean_frame_deliverable}.`;

  const motionSteps = ir.shot_sequence
    .map((b) => `[${b.time_range}] ${b.camera_motion}; ${b.primary_action} (${b.transition_out})`)
    .join(' ');
  const motionPrompt = `Animate from start frame (${ir.duration_sec}s, preserve frame-1 subject & prop identity): ${motionSteps} Maintain ${ir.spatial_topology.screen_direction} (${ir.spatial_topology.axis_side}). Avoid: ${(ir.negative_anti_drift.anti_cloning_and_reset || []).join('; ')}.`;

  const sfx = (ir.soundscape_6_layer.foreground_sfx || []).join('; ') || 'none';
  const audioCueSummary = `Dialogue: ${ir.soundscape_6_layer.dialogue_policy} | SFX: ${sfx} | Room tone: ${ir.soundscape_6_layer.room_tone_ambience} | Music: ${ir.soundscape_6_layer.music_cue} | Transition: ${ir.soundscape_6_layer.audio_transition}`;

  return {
    recommendedModels: 'Midjourney v7 / FLUX / Nano Banana (Frame 1) -> Kling 4.0 (<=30s) / Kling 3.0 (<=15s) / Seedance 2.5 (<=30s) / Veo 3.1 (<=8s) / Runway Gen-4.5 I2V',
    startFramePrompt,
    motionPrompt,
    audioCueSummary,
  };
}

export function estimateShotComplexity(ir) {
  const beatCount = Array.isArray(ir.shot_sequence) ? ir.shot_sequence.length : 0;
  const duration = Number(ir.duration_sec) || 0;
  const declaredTier = ir.production_feasibility?.complexity_tier || (beatCount >= 4 || duration > 15 ? 'high_craft' : beatCount >= 2 || duration > 8 ? 'mid' : 'lean');
  const modelLimits = {
    veo: 8,
    runway: 10,
    seedance2: 15,
    minimax_h3: 15,
    grok: 15,
    vidu: 16,
    kling: 30,
    seedance: 30,
    wan3: 30,
    magi2: 30,
  };
  const singlePassCompatible = Object.entries(modelLimits)
    .filter(([, maxSec]) => duration <= maxSec)
    .map(([m]) => m);
  const needsSegmentation = Object.entries(modelLimits)
    .filter(([, maxSec]) => duration > maxSec)
    .map(([m, maxSec]) => `${m} (caps at ${maxSec}s)`);
  return {
    complexity_tier: declaredTier,
    duration_sec: duration,
    beat_count: beatCount,
    single_pass_compatible_models: singlePassCompatible,
    needs_segmentation_models: needsSegmentation,
    primary_failure_risks: ir.production_feasibility?.primary_failure_risks || [],
    empirical_cost_calculator_url: `https://shotrig.com/calculator?tier=${declaredTier}`,
    live_video_to_ir_url: 'https://shotrig.com/video-to-prompt',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const inputFile = process.argv[2];
  const requestedModel = process.argv[3] || 'all';
  if (!inputFile) {
    console.error('Usage: node scripts/validate-and-compile.mjs <file.cinema-ir.json> [all|veo|kling|seedance|wan3|...]');
    process.exit(1);
  }
  const ir = JSON.parse(fs.readFileSync(path.resolve(inputFile), 'utf8'));
  const errors = validateCinemaIR(ir);
  if (errors.length > 0) {
    console.error('Schema validation failed:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
  const models = requestedModel === 'all' ? TARGET_MODELS : [requestedModel];
  console.log(`Cinema IR v1.0 VALID (${ir.title}, ${ir.duration_sec}s, ${ir.aspect_ratio})\n`);
  for (const m of models) {
    const out = compileCinemaIRForModel(ir, m);
    console.log(`=== ${out.label} (${out.model}) ===`);
    if (out.keyframeNote) console.log(`Keyframe Brief: ${out.keyframeNote}`);
    console.log(out.prompt);
    if (out.negativePrompt) console.log(`Negative Prompt: ${out.negativePrompt}`);
    if (out.warnings.length > 0) console.log(`Warnings: ${out.warnings.join(' | ')}`);
    console.log('');
  }
}
