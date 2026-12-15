// Offline unit tests for optional Polymarket V2 builderConfig resolution.
// Run: node kasia-console/src/services/polymarket-builder-config.test.mjs
import assert from 'node:assert/strict';
import { resolvePolymarketBuilderConfig } from './polymarket-builder-config.js';

const VALID_UPPER = `0x${'A1B2C3D4'.repeat(8)}`;
const VALID_LOWER = VALID_UPPER.toLowerCase();
const ZERO = `0x${'0'.repeat(64)}`;

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

check('unset or whitespace returns undefined with zero warnings', () => {
  const warnings = [];
  const warn = (m) => warnings.push(m);
  assert.equal(resolvePolymarketBuilderConfig({}, warn), undefined);
  assert.equal(resolvePolymarketBuilderConfig({ POLYMARKET_BUILDER_CODE: '' }, warn), undefined);
  assert.equal(resolvePolymarketBuilderConfig({ POLYMARKET_BUILDER_CODE: '   \t\n ' }, warn), undefined);
  assert.equal(resolvePolymarketBuilderConfig(undefined, warn), undefined);
  assert.equal(warnings.length, 0);
});

check('valid uppercase/mixed-case 64-hex bytes32 normalizes to lowercase with zero warnings', () => {
  const warnings = [];
  const warn = (m) => warnings.push(m);
  const res = resolvePolymarketBuilderConfig({ POLYMARKET_BUILDER_CODE: VALID_UPPER }, warn);
  assert.deepEqual(res, { builderCode: VALID_LOWER });
  assert.equal(warnings.length, 0);
});

check('surrounding whitespace around valid code trims cleanly', () => {
  const warnings = [];
  const res = resolvePolymarketBuilderConfig(
    { POLYMARKET_BUILDER_CODE: `  ${VALID_UPPER} \n` },
    (m) => warnings.push(m),
  );
  assert.deepEqual(res, { builderCode: VALID_LOWER });
  assert.equal(warnings.length, 0);
});

check('all-zero bytes32 logs explicit warning and returns undefined', () => {
  const warnings = [];
  const res = resolvePolymarketBuilderConfig({ POLYMARKET_BUILDER_CODE: ZERO }, (m) => warnings.push(m));
  assert.equal(res, undefined);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /POLYMARKET_BUILDER_CODE/);
});

check('malformed hex / wrong length / missing 0x logs warning and returns undefined', () => {
  for (const bad of ['0x1234', 'a1'.repeat(32), `0x${'g'.repeat(64)}`, `0x${'1'.repeat(65)}`]) {
    const warnings = [];
    const res = resolvePolymarketBuilderConfig({ POLYMARKET_BUILDER_CODE: bad }, (m) => warnings.push(m));
    assert.equal(res, undefined);
    assert.equal(warnings.length, 1);
  }
});

console.log(`All ${passed} assertions passed.`);
