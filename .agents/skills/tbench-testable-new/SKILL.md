---
name: tbench-testable-new
description: Add a "tuple" of two files. One file for implementation and another its spec test coverage.
---

# Add main Typescript file with some logic

Get filename from the prompt.  
Generate initial contents based on the prompt like following:
- define type of symbol to be exported from the file (like: function, class, enum, constant, etc)
- for functions, prefer `export const` instead of `export function` (unless specified in prompt)
- create respective content with export
- do not ask for any signatures, parameters, return values, types, etc; assume empty initial logic
Then create the file using `ts-file-new` skill.

# Add spec Typescript file with basic scaffolding

Add new TBench spec file for main file above using `tench-testable-new` skill.

# Guidelines

Try to run the two tasks above in parallel to speed things up.
