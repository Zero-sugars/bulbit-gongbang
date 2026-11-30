(() => {
  "use strict";

  function circuit(name, points, links, lit) {
    const neighbors = points.map(() => 0);
    for (const [a, b] of links) {
      neighbors[a] |= 1 << b;
      neighbors[b] |= 1 << a;
    }
    return {
      name, points, links, neighbors,
      initial: lit.reduce((mask, i) => mask | (1 << i), 0),
      full: (1 << points.length) - 1
    };
  }

  const levels = [
    circuit("작은 고리",
      [[40, 64], [278, 45], [295, 169], [334, 312], [54, 182]],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], [0, 2, 4]),
    circuit("두 갈래 길",
      [[46, 80], [230, 45], [414, 80], [230, 174], [84, 288], [384, 288]],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]], [1, 4]),
    circuit("쌍둥이 고리",
      [[25, 146], [133, 33], [242, 146], [133, 265], [351, 33], [460, 146], [351, 265]],
      [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6], [6, 2]], [1, 2, 5]),
    circuit("접힌 사다리",
      [[30, 75], [155, 38], [282, 66], [409, 33], [55, 263], [180, 225], [307, 253], [435, 219]],
      [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4], [2, 6], [3, 7]], [2, 4]),
    circuit("별의 궤도",
      [[240, 15], [378, 54], [439, 151], [374, 249], [239, 286], [101, 248], [40, 151], [101, 54], [240, 151]],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 8], [4, 8]], [0, 4, 6]),
    circuit("마지막 회로",
      [[82, 25], [240, 25], [398, 25], [25, 153], [167, 153], [312, 153], [455, 153], [82, 280], [240, 280], [398, 280]],
      [[0, 1], [1, 2], [0, 3], [0, 4], [2, 6], [3, 4], [4, 5], [5, 6], [3, 7], [4, 8], [5, 9], [6, 9], [7, 8], [8, 9]], [1, 3, 6, 7])
  ];

  function press(level, state, i) {
    return state ^ ((1 << i) | level.neighbors[i]);
  }

  function restoreRun(level, saved) {
    let mask = level.initial;
    const steps = [];
    for (const i of Array.isArray(saved) ? saved : []) {
      if (!Number.isInteger(i) || i < 0 || i >= level.points.length || mask === level.full) break;
      steps.push(i);
      mask = press(level, mask, i);
    }
    return { mask, steps };
  }

  // Each switch press costs one move, so the first complete state in a breadth-first search is optimal.
  function solve(level, start) {
    if (start === level.full) return { distance: 0, next: null };
    const queue = [{ state: start, distance: 0, next: null }];
    const seen = new Uint8Array(level.full + 1);
    seen[start] = 1;
    for (let head = 0; head < queue.length; head++) {
      const current = queue[head];
      for (let i = 0; i < level.points.length; i++) {
        const state = press(level, current.state, i);
        if (seen[state]) continue;
        const next = current.next ?? i;
        const distance = current.distance + 1;
        if (state === level.full) return { distance, next };
        seen[state] = 1;
        queue.push({ state, distance, next });
      }
    }
    throw new Error("회로의 해를 찾을 수 없습니다.");
  }

  const api = { levels, press, solve, restoreRun };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.LampCircuit = api;
})();
