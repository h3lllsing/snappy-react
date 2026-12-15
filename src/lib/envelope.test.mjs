import test from 'node:test'
import assert from 'node:assert/strict'
import { unwrapDoc } from './envelope.js'

test('unwraps the API { data } document envelope', () => {
  const doc = { path: 'EVIDENCE/agent-latest.md', name: 'agent-latest.md', content: '# STEP C' }
  assert.deepEqual(unwrapDoc({ data: doc }), doc)
})

test('passes a bare document through unchanged', () => {
  const doc = { path: 'README.md', name: 'README.md', content: 'hello' }
  assert.equal(unwrapDoc(doc), doc)
})
