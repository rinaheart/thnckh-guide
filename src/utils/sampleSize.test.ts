import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOneMeanSampleSize,
  calculateOneProportionSampleSize,
} from './sampleSize';

test('calculates standard 95% confidence p=0.5 d=0.05 with 10% non-response accurately', () => {
  const res = calculateOneProportionSampleSize({
    zScore: 1.96,
    proportion: 0.5,
    precision: 0.05,
    nonResponseRatePercent: 10,
  });

  assert.equal(res.valid, true);
  if (res.valid) {
    // 1.96^2 * 0.25 / 0.0025 = 384.16 -> ceil = 385
    assert.equal(res.nValidRequired, 385);
    // 385 / 0.9 = 427.777... -> ceil = 428
    assert.equal(res.nInvited, 428);
    assert.equal(res.extraInvited, 43);
  }
});

test('returns identical invited count when non-response rate is 0%', () => {
  const res = calculateOneProportionSampleSize({
    zScore: 1.96,
    proportion: 0.3,
    precision: 0.05,
    nonResponseRatePercent: 0,
  });

  assert.equal(res.valid, true);
  if (res.valid) {
    // 1.96^2 * 0.21 / 0.0025 = 322.6944 -> ceil = 323
    assert.equal(res.nValidRequired, 323);
    assert.equal(res.nInvited, 323);
    assert.equal(res.extraInvited, 0);
  }
});

test('rejects invalid proportion or precision inputs without silent fallback', () => {
  const invalidP = calculateOneProportionSampleSize({
    zScore: 1.96,
    proportion: 1.2,
    precision: 0.05,
    nonResponseRatePercent: 10,
  });
  assert.equal(invalidP.valid, false);

  const invalidD = calculateOneProportionSampleSize({
    zScore: 1.96,
    proportion: 0.5,
    precision: 0,
    nonResponseRatePercent: 10,
  });
  assert.equal(invalidD.valid, false);
});

test('calculates one-mean sample size n = (Z * sigma / d)^2 accurately with non-response reserve', () => {
  const res = calculateOneMeanSampleSize({
    zScore: 1.96,
    standardDeviation: 2.0,
    precision: 0.5,
    nonResponseRatePercent: 10,
  });

  assert.equal(res.valid, true);
  if (res.valid) {
    // (1.96 * 2 / 0.5)^2 = 7.84^2 = 61.4656 -> ceil = 62
    assert.equal(res.nValidRequired, 62);
    // 62 / 0.9 = 68.888... -> ceil = 69
    assert.equal(res.nInvited, 69);
    assert.equal(res.extraInvited, 7);
  }
});

test('rejects invalid SD or precision in one-mean calculator', () => {
  const invalidSd = calculateOneMeanSampleSize({
    zScore: 1.96,
    standardDeviation: 0,
    precision: 0.5,
    nonResponseRatePercent: 10,
  });
  assert.equal(invalidSd.valid, false);

  const invalidD = calculateOneMeanSampleSize({
    zScore: 1.96,
    standardDeviation: 2,
    precision: -0.1,
    nonResponseRatePercent: 10,
  });
  assert.equal(invalidD.valid, false);
});
