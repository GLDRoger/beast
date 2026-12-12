import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderDelegation } from '../lib/delegation.mjs'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('Codex examples and generated delegation follow the global default', () => {
  const policy = read('home/shared/USER.md')
  const model = policy.match(/Default:.*?`(gpt-[\w.-]+)`/)?.[1]
  assert.equal(model, 'gpt-6.3-astra')
  for (const text of [read('home/agents/skill-modules/headless-models/SKILL.md'), renderDelegation({ targets: [], direct: ['codex', 'claude'] })]) {
    assert.match(text, /--effort high /)
    assert.match(text, /model_reasoning_effort=high /)
    assert.ok(text.includes(`codex exec --model ${model} `))
  }
  const example = read('home/codex/config.toml.example')
  assert.ok(example.includes(`# model = "${model}"`))
  assert.match(example, /^model_reasoning_effort = "high"$/m)
  assert.doesNotMatch(policy, /gpt-6\.2-|GPT-6\.2|Muse Wonder/)
})

test('routing requires independent input without recursive swarms', () => {
  const policy = read('home/shared/USER.md')
  const routing = policy.split('## Calling each model')[0]
  assert.match(routing, /Swarm only on medium and large tasks/)
  assert.match(routing, /stay solo/)
  assert.doesNotMatch(routing, /always delegate/i)
  assert.match(routing, /Mechanical checks.*high/)
  assert.match(routing, /Neon.*Opus.*peers/)
  assert.doesNotMatch(routing, /\| (low|medium) \||(?:low|medium) effort/)
  assert.match(policy, /don't delegate further/)
  assert.match(read('home/shared/BEAST.md'), /strongest objection/)
})
