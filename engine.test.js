// Run with: node --test engine.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./engine.js');
const Pond = globalThis.Pond;

function board(...rows) {
  const grid = rows.join('');
  return {
    size: rows.length, pos: grid.indexOf('S'), goal: grid.indexOf('G'),
    pads: [...grid].map(c => c === '.' ? 0 : c === '2' ? 2 : 1),
  };
}

const sorted = cells => [...cells].sort((a, b) => a - b);

test('moves sees only the nearest occupied cell on each ray, even across water', () => {
  assert.equal(typeof Pond?.moves, 'function');
  const cross = board('..o.G', 'o....', 'o.S2o', 'o.o..', '..o..');
  assert.deepEqual(sorted(Pond.moves(cross)), [2, 10, 13, 17]);
  const edge = board('o..o', 'S.o.', '...o', 'G...');
  assert.deepEqual(sorted(Pond.moves(edge)), [0, 6]);
  const blocked = board('SG.o', '....', '....', '....');
  assert.deepEqual(Pond.moves(blocked), []);
});

test('hop rejects illegal destinations and consumes one layer only on departure', () => {
  assert.equal(typeof Pond.hop, 'function');
  const s = board('S.2G', '..o.', '....', '....');
  Object.freeze(s.pads);
  Object.freeze(s);
  for (const to of [0, 1, 3, 6, -1, 16, null, undefined, '2', 2.5, NaN]) {
    assert.equal(Pond.hop(s, to), null);
  }
  const first = Pond.hop(s, 2);
  assert.notEqual(first.pads, s.pads);
  const expected = s.pads.slice();
  expected[0] = 0;
  assert.deepEqual(first, { ...s, pos: 2, pads: expected });
  assert.deepEqual(Pond.moves(first), [6]);
  const away = Pond.hop(first, 6);
  assert.equal(away.pads[2], 1);
  assert.equal(first.pads[2], 2);
  const back = Pond.hop(away, 2);
  assert.deepEqual(Pond.moves(back), [3]);
  const win = Pond.hop(back, 3);
  assert.equal(win.pos, 3);
  assert.equal(win.pads[2], 0);
  assert.deepEqual(Pond.moves(win), []);
  assert.equal(Pond.hop(win, 2), null);
});

test('solve returns destinations through the lotus, [] after winning, null in a trap', () => {
  assert.equal(typeof Pond.solve, 'function');
  const s = board('S.2G', '..o.', '....', '....');
  Object.freeze(s.pads);
  Object.freeze(s);
  const path = Pond.solve(s);
  assert.deepEqual(path, [2, 6, 2, 3]);
  const win = path.reduce(Pond.hop, s);
  assert.deepEqual(Pond.solve(win), []);
  const trap = Pond.hop(board('S2.G', '....', '....', '....'), 1);
  assert.deepEqual(Pond.moves(trap), []); // A second leaf remains underfoot.
  assert.equal(Pond.solve(trap), null);
  assert.equal(Pond.solve(board('So..', '....', '....', '...G')), null);
});

function initial({ size, start, goal, pads }) {
  return { size, pos: start, goal, pads: pads.slice() };
}

test('24 distinct playable ponds, in three chapters, with doubles starting at #9', () => {
  const { levels } = Pond;
  assert.ok(Array.isArray(levels));
  assert.equal(levels.length, 24);
  const layouts = new Set();
  for (const [i, level] of levels.entries()) {
    const { size, start, goal, pads } = level;
    assert.equal(size, 4 + Math.floor(i / 8));
    assert.ok(Array.isArray(pads));
    assert.equal(pads.length, size * size);
    assert.ok(pads.every(v => [0, 1, 2].includes(v)));
    assert.ok(Number.isInteger(start) && Number.isInteger(goal));
    assert.notEqual(start, goal);
    assert.equal(pads[start], 1);
    assert.equal(pads[goal], 1);
    assert.equal(pads.includes(2), i >= 8);
    layouts.add(pads.join(''));
    const s = initial(level);
    assert.ok(Pond.moves(s).length >= 2, `opening choices on #${i + 1}`);
    const path = Pond.solve(s);
    assert.ok(path, `no solution on #${i + 1}`);
    assert.equal(path.length, pads.reduce((a, b) => a + b) - 1);
    assert.equal(path.reduce(Pond.hop, s).pos, goal);
  }
  assert.equal(layouts.size, levels.length);
  const first = initial(levels[0]);
  const count = first.pads.filter(Boolean).length;
  assert.ok(count >= 7 && count <= 10);
  for (const to of Pond.moves(first)) assert.ok(Pond.solve(Pond.hop(first, to)));
});

// Independent rule oracle: filter occupied rows/columns in board order, then
// take the adjacent entries. In particular, remove the locked goal *after*
// choosing neighbors. Do not use engine transitions to build the oracle.
function neighbors({ size, pos, goal, pads }) {
  if (pos === goal) return [];
  const row = [], col = [];
  pads.forEach((v, i) => {
    if (!v) return;
    if (Math.floor(i / size) === Math.floor(pos / size)) row.push(i);
    if (i % size === pos % size) col.push(i);
  });
  const adjacent = line => {
    const j = line.indexOf(pos);
    return [line[j - 1], line[j + 1]];
  };
  const open = pads.reduce((sum, v) => sum + v, 0) === 2;
  return [...adjacent(row), ...adjacent(col)].filter(i => i !== undefined && (i !== goal || open));
}

function after(s, to) {
  const pads = s.pads.slice();
  pads[s.pos] -= 1;
  return { ...s, pos: to, pads };
}

test('all reachable states agree with independent move, transition and win checks', t => {
  let states = 0, traps = 0;
  for (const [i, level] of Pond.levels.entries()) {
    const results = new Map();
    function check(s) {
      const key = `${s.pos}/${s.pads.join('')}`;
      if (results.has(key)) return results.get(key);
      const msg = `#${i + 1} ${key}`;
      const options = neighbors(s);
      assert.deepEqual(sorted(Pond.moves(s)), sorted(options), msg);
      let canWin = s.pos === s.goal;
      for (const to of options) {
        const next = after(s, to);
        assert.deepEqual(Pond.hop(s, to), next, msg);
        if (check(next)) canWin = true; // Visit losing branches as well.
      }
      const path = Pond.solve(s);
      if (canWin) {
        assert.ok(Array.isArray(path), msg);
        let replay = s;
        for (const to of path) {
          assert.ok(neighbors(replay).includes(to), msg);
          replay = after(replay, to);
        }
        assert.equal(replay.pos, s.goal, msg);
      } else {
        traps++;
        assert.equal(path, null, msg);
      }
      results.set(key, canWin);
      return canWin;
    }
    assert.ok(check(initial(level)));
    states += results.size;
  }
  t.diagnostic(`${states} reachable states verified, including ${traps} without a winning route`);
});
