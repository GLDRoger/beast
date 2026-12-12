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
    assert.ok(text.includes(`codex exec --model ${model} `))
  }
  const example = read('home/codex/config.toml.example')
  assert.ok(example.includes(`# model = "${model}"`))
  assert.match(example, /^model_reasoning_effort = "medium"$/m)
  assert.doesNotMatch(policy, /gpt-6\.2-|GPT-6\.2|Muse Wonder/)
})
