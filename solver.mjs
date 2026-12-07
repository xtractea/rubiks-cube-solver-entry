// solver.mjs — my own search driver on top of the kit's two-phase engine
// (cube.mjs / twophase.mjs, Herbert Kociemba's algorithm as cubejs implements it,
// MIT, see NOTICE). The competitive edge is the search strategy, not the engine:
//
// A cube and its inverse are solved by different search paths. Solving the
// inverse cube and inverting that solution gives a solution of the original
// cube of the same length, but the search that finds it explores a different
// part of the tree, so it often finds a shorter one than the forward search
// alone. Taking the shorter of the two (and of a guaranteed first solution)
// finds shorter solutions than either search on its own, for the same node
// budget. Everything is budgeted by node count, never by the clock, so two
// runs on the same data produce the same output.

import { Cube } from './cube.mjs';

/** The inverse of a cube: inv.cp[cp[i]] = i, inv.co[cp[i]] = -co[i] (mod 3), and likewise the edges. */
export function inverseCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** Inverts a move list: reverse the order and invert each move (U <-> U', U2 stays U2). */
export function invertMoves(moves) {
  return moves
    .slice()
    .reverse()
    .map((m) => {
      const face = (m / 3) | 0;
      const power = m % 3;
      return face * 3 + (power === 1 ? 1 : 2 - power);
    });
}
