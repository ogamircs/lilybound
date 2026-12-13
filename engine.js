// Lilybound — classic script. All indices are zero-based, in row-major order.
(() => {
  'use strict';

  // S = start, G = lotus, o = single leaf, 2 = stack, . = water.
  // Spaces are row breaks. Keep the layouts readable for play balancing.
  const levels = [
    // First hops: either way out of the opening pond can win.
    'o.oG ..oo oS.. oo.o',
    'Gooo ..S. .o.. oooo',
    '.oSo Goo. ..oo ooo.',
    'oo.o ooG. .ooo o..S',
    '.ooo o.oG oo.o oSo.',
    'o.Go o.oo ooo. oS.o',
    '.oSo oo.o G.oo oooo',
    'oGo. oooo oo.o .Soo',
    // Stacked leaves: the first double is one hop north of the frog.
    'oo2.. ..S.. .o.oo .Go.o o...o',
    'So... o2..o ooo.. ..ooo ...Go',
    '2.ooo .o..o o.G.. .S..o o.ooo',
    '.Go.S o.o.o .o.o. o.o.o 2.o2.',
    'oo2.S oo.o. ....o .G.o2 o.oo.',
    '..o.2 oS.oo .ooo. oo.2o G.o..',
    'o2.So .ooo. 2.o.o .ooG. .ooo.',
    '.o.o. o.2.o o.S.o Goooo .2o2.',
    // Long crossings: leave a route back to the stacks.
    '2..o2o .oS... .o..o. .o..o. ...oo. oGo..o',
    '..2ooo ..o..o o..o.. oo.o.. ..o..G ..2oSo',
    '..o22. Go...o ..2..o .Soo.o o.o.o. .o..o.',
    'o.oG.o o...o. .o.2o. .S.oo. o...2. 2.oo.o',
    '.2oo.. So.... ..o2oG oooo.. ....oo ..oo2.',
    'o..G.o .oooo. ....oo S2.... .ooo2o o.2..o',
    'oo..o2 2..o.o ..2oo. .oo... o.o..S oG..2o',
    '2.o.oo .....o .ooo.. o2.o.S G.o2.. 2oo..o',
  ].map(layout => {
    const rows = layout.split(' ');
    const cells = rows.join('');
    return {
      size: rows.length,
      start: cells.indexOf('S'),
      goal: cells.indexOf('G'),
      pads: Array.from(cells, c => c === '.' ? 0 : c === '2' ? 2 : 1),
    };
  });

  function moves({ size, pos, goal, pads }) {
    if (pos === goal) return [];
    const targets = [];
    const row = Math.floor(pos / size);
    const col = pos % size;

    function scan(step, distance) {
      for (let n = 1; n <= distance; n++) {
        const to = pos + step * n;
        if (!pads[to]) continue;
        // A closed lotus still blocks the ray. Count the leaf under the frog too.
        if (to !== goal || pads.every((v, i) => !v || i === goal || (i === pos && v === 1))) {
          targets.push(to);
        }
        break;
      }
    }

    scan(-size, row);
    scan(1, size - col - 1);
    scan(size, size - row - 1);
    scan(-1, col);
    return targets;
  }

  function advance({ size, pos, goal, pads }, to) {
    const next = pads.slice();
    next[pos]--;
    return { size, pos: to, goal, pads: next };
  }

  function hop(state, to) {
    return moves(state).includes(to) ? advance(state, to) : null;
  }

  function solve(state) {
    // Each hop consumes one layer, so the search is acyclic. Different routes
    // can converge; cache exhausted positions for this particular goal only.
    const dead = new Set();
    const path = [];
    function visit(s) {
      if (s.pos === s.goal) return true;
      const key = s.pos + ':' + s.pads.join('');
      if (dead.has(key)) return false;
      for (const to of moves(s)) {
        path.push(to);
        if (visit(advance(s, to))) return true;
        path.pop();
      }
      dead.add(key);
      return false;
    }
    return visit(state) ? path : null;
  }

  globalThis.Pond = { levels, moves, hop, solve };
})();
