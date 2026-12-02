---
name: ts-file-new
description: Add a generic TypeScript file from a filename and a Markdown code block, following the project's structure and lint conventions.
---

# Add a TypeScript file

Use this skill when asked to create a TypeScript file from code supplied in a prompt.

1. Identify the requested filename and destination.  
Prefer an explicit path in the request;  
otherwise infer the directory from the prompt context and nearby project files.  
If the filename or destination cannot be determined confidently, ask a focused question before editing.

2. Locate the Markdown fenced code block as the file contents right below the skill invocation.  
Use the code inside the fence, not the fence itself.  
Ask which code block to use if ambiguous.  

3. Inspect the applicable `tsconfig` and nearby TypeScript files before resolving imports.  
Honor configured path mappings and project module resolution.  
For example, with `NodeNext`, follow the project's relative-import extension convention (commonly `.js` in TypeScript source).  
 Keep valid supplied imports, add only imports required by the code, and do not leave unresolved or unused imports.

4. Check the project ESLint configuration and match its conventions.  
  In this repository, use:
    - single-quoted strings
    - semicolons for statements
    - two-space indentation
    - and no delimiters between multiline interface/type members.

   Preserve the supplied code behavior; make only necessary import and style adjustments.

5. Create the file at the chosen path.  
Do not silently overwrite an existing file.  
Ask before replacing it unless the request explicitly authorizes that.  
Add new line at the end of file if applicable right away to avoid fixing later with esint.

6. Run checks
    - eslint: `pnpm run lint:base <file>`
    - typescript: Run typescript for `<file>` with respect to TS config
