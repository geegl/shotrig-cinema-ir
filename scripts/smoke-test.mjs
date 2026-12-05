#!/usr/bin/env node
/**
 * Deterministic end-to-end smoke test for ShotRig Cinema IR CLI + Local Stdio MCP Server.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TARGET_MODELS,
  compileCinemaIRForModel,
  compileI2VPair,
  estimateShotComplexity,
  validateCinemaIR,
} from './validate-and-compile.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sampleIr = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'examples/briefcase-handoff.cinema-ir.json'), 'utf8'),
);

// 1. Direct library checks
assert.deepEqual(validateCinemaIR(sampleIr), []);
assert.equal(TARGET_MODELS.length, 11);
assert.ok(!TARGET_MODELS.includes('sora2'), 'Active TARGET_MODELS must not include archived sora2');
assert.ok(
  !sampleIr.production_feasibility.recommended_models.includes('sora2'),
  'Example recommended_models must not include archived sora2',
);
for (const m of TARGET_MODELS) {
  const out = compileCinemaIRForModel(sampleIr, m);
  assert.ok(out.prompt && out.prompt.length > 40, `Compiled prompt empty for ${m}`);
}
const archivedSora = compileCinemaIRForModel(sampleIr, 'sora2');
assert.equal(archivedSora.archived, true);
assert.ok(archivedSora.warnings.some((w) => w.includes('ARCHIVED MODEL')));
const i2v = compileI2VPair(sampleIr);
assert.ok(i2v.startFramePrompt.includes('Static frame-1'));
assert.ok(i2v.motionPrompt.includes('Animate from start frame'));
const complexity = estimateShotComplexity(sampleIr);
assert.ok(complexity.single_pass_compatible_models.includes('kling'));
assert.ok(!complexity.single_pass_compatible_models.includes('sora2'));

// 2. Live stdio MCP protocol check (initialize -> tools/list -> tools/call x4)
const child = spawn('node', [path.join(ROOT, 'scripts/mcp-server.mjs')], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

const responses = new Map();
let buf = '';
child.stdout.on('data', (chunk) => {
  buf += chunk.toString('utf8');
  let nl;
  while ((nl = buf.indexOf('\n')) !== -1) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined) responses.set(msg.id, msg);
  }
});

function rpc(id, method, params = {}) {
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
}

rpc(1, 'initialize', { protocolVersion: '2025-03-26', clientInfo: { name: 'smoke', version: '1.0' } });
rpc(2, 'tools/list');
rpc(3, 'tools/call', { name: 'validate_cinema_ir', arguments: { cinema_ir: sampleIr } });
rpc(4, 'tools/call', {
  name: 'compile_video_prompt',
  arguments: { cinema_ir: sampleIr, target_model: 'all' },
});
rpc(5, 'tools/call', { name: 'compile_i2v_pair', arguments: { cinema_ir: sampleIr } });
rpc(6, 'tools/call', { name: 'estimate_shot_complexity', arguments: { cinema_ir: sampleIr } });
rpc(7, 'tools/call', {
  name: 'compile_video_prompt',
  arguments: { cinema_ir: sampleIr, target_model: 'sora2' },
});
child.stdin.end();

await new Promise((resolve, reject) => {
  child.on('error', reject);
  child.on('close', (code) => {
    if (code !== 0) reject(new Error(`MCP server exited with code ${code}`));
    else resolve();
  });
});

assert.equal(responses.get(1)?.result?.serverInfo?.name, 'shotrig-cinema-ir');
const listedTools = responses.get(2)?.result?.tools || [];
assert.equal(listedTools.length, 4);
const compileTool = listedTools.find((t) => t.name === 'compile_video_prompt');
assert.ok(compileTool.description.includes('schema/cinema-ir-v1.schema.json'));
assert.ok(compileTool.inputSchema.properties.cinema_ir.examples?.[0]?.shot_sequence?.length > 0);
assert.equal(JSON.parse(responses.get(3).result.content[0].text).valid, true);
const allCompiled = JSON.parse(responses.get(4).result.content[0].text).compiled;
assert.equal(Object.keys(allCompiled).length, 11);
assert.ok(!('sora2' in allCompiled));
assert.ok(JSON.parse(responses.get(5).result.content[0].text).startFramePrompt.length > 30);
assert.ok(JSON.parse(responses.get(6).result.content[0].text).live_video_to_ir_url.includes('shotrig.com'));
const archivedCompiled = JSON.parse(responses.get(7).result.content[0].text).compiled;
assert.equal(archivedCompiled.model, 'sora2');
assert.equal(archivedCompiled.archived, true);

console.log('ALL CLI + MCP SMOKE TESTS PASSED (11 active models + 1 archived sora2 + 4 MCP tools verified).');
