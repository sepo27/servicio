---
name: tbench-spec-new
description: Add a generic TBench (Test Bench) TypeScript spec file from a filename and prompt parameters.
---

# Add a TBench spec file

Use this skill when asked to create a TypeScript spec file using the project's TBench test helper.

1. Determine the base filename from the input.  
If a directory is included, use it for the new file; otherwise infer the destination from the prompt context and the file being tested.  
Ask a focused question if the destination cannot be determined confidently.

2. Normalize the base filename by removing a trailing `.spec` and/or `.ts` before constructing the output name.  
Create the file as `<base>.spec.ts`, keeping it alongside the requested or inferred target.  
Do not overwrite an existing file without approval.

3. Derive the `describe` name from the normalized base filename, without any extension or `.spec` suffix:
   - For a camelCase name that identifies a function, use the function name followed by `()` (for example, `errorHandler()`).
   - For a PascalCase name that identifies a class, use the class name without parentheses (for example, `Router`).
   - Otherwise, use the base filename as-is.

4. Use this scaffold verbatim, replacing only `{spec_name}` with the derived name:

```typescript
import { TBench } from '@spec/index.js';

describe('{spec_name}', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    bench.reset();
  });
  
  it('', () => {});
});
```

5. Finally, follow `ts-file-new` skill to create as spec file with respective contents.
