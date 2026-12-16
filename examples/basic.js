import { planTimeline } from 'video-production-core';

const result = planTimeline([
  { id: 'panel', track: 'base', startFrame: 0, frameCount: 90 },
  { id: 'title', track: 'overlay', startFrame: 12, frameCount: 48 }
], 30);
console.log(JSON.stringify(result, null, 2));
