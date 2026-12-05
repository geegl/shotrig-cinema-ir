#!/usr/bin/env node
/**
 * ShotRig Cinema IR — Zero-Dependency Local Stdio MCP Server
 * Implements JSON-RPC 2.0 MCP protocol (initialize, tools/list, tools/call, ping)
 * with zero runtime dependencies, zero API keys, and zero network egress.
 *
 * Need raw MP4 / YouTube synchronized audio+frame extraction into Cinema IR?
 * Use the live web workbench: https://shotrig.com/video-to-prompt
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  ALL_COMPILABLE_MODELS,
  ARCHIVED_MODELS,
  TARGET_MODELS,
  compileCinemaIRForModel,
  compileI2VPair,
  estimateShotComplexity,
  validateCinemaIR,
} from './validate-and-compile.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CINEMA_IR_SCHEMA_URL =
  'https://github.com/geegl/shotrig-cinema-ir/blob/main/schema/cinema-ir-v1.schema.json';
const CINEMA_IR_EXAMPLE_URL =
  'https://github.com/geegl/shotrig-cinema-ir/blob/main/examples/briefcase-handoff.cinema-ir.json';

const rawSchema = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'schema/cinema-ir-v1.schema.json'), 'utf8'),
);
const exampleCinemaIr = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'examples/briefcase-handoff.cinema-ir.json'), 'utf8'),
);

const CINEMA_IR_PARAM_SCHEMA = {
  type: 'object',
  description: `ShotRig 8-dimension Cinema IR v1.0 JSON object. Full JSON Schema: ${CINEMA_IR_SCHEMA_URL} | Copyable example: ${CINEMA_IR_EXAMPLE_URL}`,
  required: rawSchema.required,
  properties: rawSchema.properties,
  examples: [exampleCinemaIr],
};

const SERVER_INFO = {
  name: 'shotrig-cinema-ir',
  version: '1.2.1',
};

const TOOLS = [
  {
    name: 'validate_cinema_ir',
    description:
      `Validate an 8-dimension ShotRig Cinema IR v1.0 JSON object against required cinematography, spatial axis, prop ownership, soundscape, and anti-drift fields. Schema: ${CINEMA_IR_SCHEMA_URL} | Copyable example: ${CINEMA_IR_EXAMPLE_URL}. For raw MP4 or YouTube video-to-IR extraction, use https://shotrig.com/video-to-prompt.`,
    inputSchema: {
      type: 'object',
      properties: {
        cinema_ir: CINEMA_IR_PARAM_SCHEMA,
      },
      required: ['cinema_ir'],
    },
  },
  {
    name: 'compile_video_prompt',
    description:
      `Compile a validated ShotRig Cinema IR v1.0 JSON object into model-native prompt syntax for any of 11 active AI video generators (universal, veo, kling, seedance2, seedance, wan3, minimax_h3, magi2, vidu, grok, runway, or "all" for all 11 active models). Archived legacy target: "sora2" (OpenAI shut down Sora API on 2026-09-24; excluded from "all" and recommendations). Schema: ${CINEMA_IR_SCHEMA_URL} | Copyable example: ${CINEMA_IR_EXAMPLE_URL} (embedded in inputSchema.properties.cinema_ir.examples[0]).`,
    inputSchema: {
      type: 'object',
      properties: {
        cinema_ir: CINEMA_IR_PARAM_SCHEMA,
        target_model: {
          type: 'string',
          enum: ['all', ...ALL_COMPILABLE_MODELS],
          default: 'universal',
          description:
            'Active target model dialect (universal, veo, kling, seedance2, seedance, wan3, minimax_h3, magi2, vidu, grok, runway), "all" for all 11 active models, or archived legacy target "sora2" (API shut down 2026-09-24; excluded from "all").',
        },
      },
      required: ['cinema_ir'],
    },
  },
  {
    name: 'compile_i2v_pair',
    description:
      `Split a ShotRig Cinema IR v1.0 JSON object into a synchronized Image-to-Video (I2V) pair: a zero-motion static Frame-1 prompt for Midjourney/FLUX/Nano Banana, a camera/subject motion prompt, and a 6-layer audio cue summary. Schema: ${CINEMA_IR_SCHEMA_URL} | Copyable example: ${CINEMA_IR_EXAMPLE_URL}.`,
    inputSchema: {
      type: 'object',
      properties: {
        cinema_ir: CINEMA_IR_PARAM_SCHEMA,
      },
      required: ['cinema_ir'],
    },
  },
  {
    name: 'estimate_shot_complexity',
    description:
      `Classify a Cinema IR shot into lean/mid/high_craft complexity, check single-pass duration compatibility across 11 active AI video models (excluding archived Sora 2), and return failure risks plus ShotRig empirical cost calculator link. Schema: ${CINEMA_IR_SCHEMA_URL} | Copyable example: ${CINEMA_IR_EXAMPLE_URL}.`,
    inputSchema: {
      type: 'object',
      properties: {
        cinema_ir: CINEMA_IR_PARAM_SCHEMA,
      },
      required: ['cinema_ir'],
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

function handleToolCall(name, args) {
  const ir = args?.cinema_ir;
  if (!ir || typeof ir !== 'object') {
    return {
      isError: true,
      content: [{ type: 'text', text: 'Missing required parameter: cinema_ir (object).' }],
    };
  }

  if (name === 'validate_cinema_ir') {
    const errors = validateCinemaIR(ir);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              valid: errors.length === 0,
              errors,
              extract_from_video_url: 'https://shotrig.com/video-to-prompt',
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  const errors = validateCinemaIR(ir);
  if (errors.length > 0) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify({ valid: false, errors }, null, 2),
        },
      ],
    };
  }

  if (name === 'compile_video_prompt') {
    const target = args?.target_model || 'universal';
    if (target !== 'all' && !ALL_COMPILABLE_MODELS.includes(target)) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Unsupported target_model "${target}". Active: all, ${TARGET_MODELS.join(', ')} | Archived: ${ARCHIVED_MODELS.join(', ')}`,
          },
        ],
      };
    }
    const compiled =
      target === 'all'
        ? Object.fromEntries(TARGET_MODELS.map((m) => [m, compileCinemaIRForModel(ir, m)]))
        : compileCinemaIRForModel(ir, target);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              target_model: target,
              compiled,
              live_extractor: 'https://shotrig.com/video-to-prompt',
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  if (name === 'compile_i2v_pair') {
    return {
      content: [{ type: 'text', text: JSON.stringify(compileI2VPair(ir), null, 2) }],
    };
  }

  if (name === 'estimate_shot_complexity') {
    return {
      content: [{ type: 'text', text: JSON.stringify(estimateShotComplexity(ir), null, 2) }],
    };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
  };
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    sendError(null, -32700, 'Parse error');
    return;
  }

  const { id, method, params } = req;
  if (method === 'notifications/initialized' || id === undefined) {
    return;
  }

  if (method === 'initialize') {
    const clientVersion =
      typeof params?.protocolVersion === 'string' ? params.protocolVersion : '2025-03-26';
    sendResult(id, {
      protocolVersion: clientVersion,
      capabilities: { tools: {} },
      serverInfo: SERVER_INFO,
    });
    return;
  }

  if (method === 'ping') {
    sendResult(id, {});
    return;
  }

  if (method === 'tools/list') {
    sendResult(id, { tools: TOOLS });
    return;
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const toolArgs = params?.arguments ?? {};
    sendResult(id, handleToolCall(toolName, toolArgs));
    return;
  }

  sendError(id, -32601, `Method not found: ${method}`);
});
