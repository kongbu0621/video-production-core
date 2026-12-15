/** Build a deterministic, frame-based edit plan. Intervals are [start, end). */
export function planTimeline(clips, fps = 30) {
  if (!Number.isSafeInteger(fps) || fps < 1) throw new RangeError('fps must be a positive integer');
  if (!Array.isArray(clips)) throw new TypeError('expected a clip array');
  const ids = new Set();
  const tracks = new Map();
  let durationFrames = 0;
  for (const clip of clips) {
    const { id, track, startFrame, frameCount } = clip ?? {};
    for (const key of [id, track]) {
      if (typeof key !== 'string' || !key.trim() || key !== key.trim()) {
        throw new TypeError('id and track must be nonempty trimmed strings');
      }
    }
    if (ids.has(id)) throw new RangeError('duplicate clip id');
    ids.add(id);
    if (!Number.isSafeInteger(startFrame) || startFrame < 0 ||
        !Number.isSafeInteger(frameCount) || frameCount < 1 ||
        !Number.isSafeInteger(startFrame + frameCount)) {
      throw new RangeError('invalid frame interval');
    }
    const endFrame = startFrame + frameCount;
    durationFrames = Math.max(durationFrames, endFrame);
    if (!tracks.has(track)) tracks.set(track, []);
    tracks.get(track).push({ id, startFrame, endFrame });
  }
  const ordered = Array.from(tracks.keys()).sort().map(track => {
    const items = tracks.get(track).sort((a, b) => a.startFrame - b.startFrame);
    for (let i = 1; i < items.length; i++) {
      if (items[i].startFrame < items[i - 1].endFrame) {
        throw new RangeError('overlapping clips on the same track');
      }
    }
    return { track, items };
  });
  return { schema: 'timeline/v1', fps, durationFrames, tracks: ordered };
}
