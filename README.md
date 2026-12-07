# Rubik's Cube solver

A 3x3x3 solver for make.fun's **Build the best Rubik's Cube solver, 6 December 2026**
(`rubiks-cube-solver-01-run-20261206`, $150 in USDC). It reads each scrambled cube from
`/input/<id>/cube.txt` (54-letter facelet string, Kociemba order) and writes a move string
that solves it to `/output/<id>/solution.txt`, as short as it can find in the half-turn
metric, within one 60-second run for the whole set of 10.

## How it works

The two-phase engine (`cube.mjs`, `twophase.mjs`) is Herbert Kociemba's algorithm as
cubejs 1.3.2 implements it (MIT, see `NOTICE`): coordinates, move tables and pruning
tables, searched by iterative deepening. The search strategy in `main.ts` and `solver.mjs`
is my own:

- **A guaranteed first solution.** Each cube is first solved with the engine's
  first-solution search (falling back to longer length caps if needed), so every
  instance is always answered, even if the budgeted searches below find nothing.
- **Both sides.** The same engine then keeps searching, forward and on the cube's
  inverse, each within a fixed node budget. A solution for the inverse cube,
  inverted, solves the original cube in the same number of moves — but the search
  that finds it explores a different part of the tree, so it often finds a shorter
  one than the forward search alone. The shorter of the two is answered.
- **Deterministic.** All work is budgeted by node count, never by the clock, so two
  runs on the same set write the same bytes.

## Results on the practice set

Local grade (`node cli/makefun.mjs grade-local --kit . --bot <repo> --driver process`):
score **683,493** (house baseline two-phase 1.0.0: ~585,000), all 10 instances answered,
each run ~6 s of the 60 s wall budget. Solution lengths 16–21 moves.

On three freshly drawn random sets of the same shape (16–18-move scrambles) it scored
659,000–667,500, every cube solved.

## Files

- `main.ts` — the entry point and my search driver
- `solver.mjs` — the inverse-cube helper
- `cube.mjs`, `twophase.mjs` — Kociemba two-phase engine (cubejs 1.3.2, MIT; see `NOTICE`)
- `LICENSE`, `NOTICE` — MIT licence and attribution
- `.makefun/owner.json` — proves the repository is the entrant's

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 runs `main.ts` directly (erasable TypeScript syntax only; the program is plain
JavaScript). No dependencies, no network, no clock reads.
