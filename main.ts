// rubiks-cube-solver: a 3x3x3 solver for make.fun's rubiks-cube-solver-01-run-20261206.
// The two-phase engine (cube.mjs / twophase.mjs) is Herbert Kociemba's algorithm as cubejs 1.3.2
// implements it (MIT, see NOTICE); the search strategy in this file and solver.mjs is my own:
// every cube is solved forward and also via its inverse cube, and the shorter of the two
// solutions (and of a guaranteed first solution) is answered. Node budgets, never the clock,
// bound the work, so two runs on the same set write the same bytes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { inverseCube, invertMoves } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
// Search nodes spent improving one cube, on each side (forward and inverse).
const NODES_PER_SIDE = 2000000;
// Longest solution the improving search looks for; the guaranteed first solution falls back further.
const MAX_LENGTH = 22;

initTables();

for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // A guaranteed solution first: the engine's first solution, which always exists for these
  // cubes, so every instance is answered even if the budgeted searches below find nothing.
  let best = null;
  for (const maxLength of [MAX_LENGTH, 24, 26, 30]) {
    const first = solve(cube, { maxLength, first: true });
    if (first.moves) {
      best = first.moves;
      break;
    }
  }
  if (!best) throw new Error(`${id}: no solution found`);

  // Improve it: the same engine, forward and on the inverse cube, each within a node budget.
  // A budgeted search that finds nothing leaves `best` untouched.
  const fwd = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_SIDE });
  if (fwd.moves && fwd.moves.length < best.length) best = fwd.moves;
  const rev = solve(inverseCube(cube), { maxLength: MAX_LENGTH, nodes: NODES_PER_SIDE });
  if (rev.moves) {
    const cand = invertMoves(rev.moves);
    if (cand.length < best.length) best = cand;
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
