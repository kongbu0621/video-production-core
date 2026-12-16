import test from 'node:test';
import assert from 'node:assert/strict';
import { planTimeline } from 'video-production-core';

const clip = (id, startFrame, frameCount, track = 'v') => ({ id, track, startFrame, frameCount });

test('empty timeline', () => {
  assert.deepEqual(planTimeline([]), {schema:'timeline/v1', fps:30, durationFrames:0, tracks:[]});
});
test('sorts adjacent clips and preserves gaps without mutating input', () => {
  const input = Object.freeze([clip('end', 10, 3), clip('intro', 1, 9)]);
  const plan = planTimeline(input, 25);
  assert.equal(plan.fps, 25);
  assert.deepEqual(plan.tracks[0].items, [
    {id:'intro', startFrame:1, endFrame:10}, {id:'end', startFrame:10, endFrame:13}]);
  assert.equal(plan.durationFrames, 13);
});
test('overlap across tracks and duration are independent of input order', () => {
  const a = clip('a', 0, 150), b = clip('b', 5, 8, 'text');
  assert.deepEqual(planTimeline([a,b]), planTimeline([b,a]));
  assert.equal(planTimeline([a,b]).durationFrames, 150);
});
test('overlap within a track fails', () => {
  assert.throws(() => planTimeline([clip('a',0,8), clip('b',7,2)]), /overlap/);
});
test('global clip identity', () => {
  assert.throws(() => planTimeline([clip('a',0,1),clip('a',0,1,'s')]), /duplicate/);
  for (const id of ['', null, ' x']) assert.throws(() => planTimeline([clip(id,0,1)]), TypeError);
});
test('integer frames and no overflow', () => {
  for (const [s,n] of [[-1,1],[0,0],[0,1.5],[NaN,1],[Number.MAX_SAFE_INTEGER,1]]) {
    assert.throws(() => planTimeline([clip('x',s,n)]), RangeError);
  }
});
test('invalid arrays, holes, track or fps fail closed', () => {
  for (const bad of [{}, new Array(2), [null], [clip('a',0,1,' ')]]) {
    assert.throws(() => planTimeline(bad), TypeError);
  }
  for (const fps of [0,-3,29.97,Infinity,'30']) assert.throws(() => planTimeline([],fps), RangeError);
});
