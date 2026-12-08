---
sessionId: session-261208-150035-1o4r
---

# Requirements

### Overview & Goals
Reduce the Jest/TypeScript fix to a compiler precheck followed by the existing Jest run. TypeScript 7 must typecheck the source and specs before tests execute; a type error must stop the command before Jest starts.

### Scope
- Revert the native-ESM Jest migration, its setup/helper files, and associated spec rewrites.
- Keep the existing CommonJS Jest transform and avoid adding dependencies.
- Run the installed TypeScript 7 compiler as a pre-test gate.
- Do not change application behavior or test assertions beyond restoring the prior specs.

# Technical Design

### Current Implementation
`package.json` declares the project as ESM, while the original `jest.config.js` transforms TypeScript through `ts-jest` using `tsconfig.jest.json` with CommonJS output. The current patch instead enables Jest ESM, adds dynamic-import mocking helpers, and rewrites multiple specs. TypeScript 7 is installed as `@typescript/native`; the ordinary `tsc` command resolves to the TypeScript 6 alias.

### Proposed Changes
Restore the prior CommonJS Jest config and spec files, removing `jest.setup.js` and `src/@spec/jestEsm.ts`. Keep `isolatedModules: true` for Jest transpilation so Jest does not act as the typechecker. Update the `typecheck` script to invoke `node ./node_modules/@typescript/native/bin/tsc --noEmit -p ./tsconfig.json`, then make `test:base` run `pnpm typecheck` before the existing Jest command. This separates TypeScript 7 semantic checking from Jest runtime loading and avoids maintaining ESM mocking infrastructure.

# Testing

### Validation Approach
- Confirm `pnpm typecheck` invokes TypeScript 7 and checks files under `src`, including specs.
- Run the targeted `Route.spec.ts` test command and confirm a TypeScript diagnostic prevents Jest execution when the intended type error is present.
- Run the full test suite and confirm the restored CommonJS Jest path no longer reports “Must use import to load ES Module.”
- Use a temporary invalid-type probe to confirm the precheck blocks Jest, then remove the probe.

# Delivery Steps

### ✓ Step 1: Restore the original CommonJS Jest path
Jest runs the specs through the existing CommonJS transform without the ESM bootstrap or dynamic-mock layer.
- Restore `jest.config.js` and `tsconfig.jest.json` to the CommonJS Jest setup, retaining `isolatedModules: true` for transpilation.
- Remove `jest.setup.js` and `src/@spec/jestEsm.ts`.
- Restore the affected `src/main/**/*.spec.ts` files and `src/@spec/tbench/mock/TMock.ts` to their pre-migration versions.

### ✓ Step 2: Add TypeScript 7 as the test precheck
Every test command completes a TypeScript 7 semantic check before starting Jest.
- Change `typecheck` in `package.json` to call `node ./node_modules/@typescript/native/bin/tsc --noEmit -p ./tsconfig.json` explicitly.
- Change `test:base` to run `pnpm typecheck` before the existing Jest command.
- Validate that the targeted `Route.spec.ts` command and a temporary invalid-type probe fail at the compiler gate, then run the full suite to verify the CommonJS ESM-loading error is gone.