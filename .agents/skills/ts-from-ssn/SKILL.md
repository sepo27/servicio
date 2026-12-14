---
name: ts-from-ssn
description: Convert Simplified Spec Notation (SSN) to valid TypeScript code while preserving indent and layout.
---

# Convert SSN to TypeScript

Use this skill when a prompt includes Simplified Spec Notation (SSN) and asks for TypeScript code.

SSN is an informal notation, not a strict grammar. Interpret it from indentation, TypeScript syntax, and surrounding context; do not impose YAML rules where they do not fit.

1. Identify declarations, type-like blocks, and executable statements from their syntax and context. Preserve their order, comments, and every source blank line in its corresponding position, including leading and trailing blank lines; do not trim, collapse, or add blank lines unless TypeScript syntax requires it.

2. Convert indented members under an `interface` into valid TypeScript members:
   - A member written as `name: Type` keeps its name and type. In the TypeScript output, use exactly one colon between the member name and its type; do not duplicate colons or add punctuation after the type unless needed by the syntax.
   - A member written as `name?` is optional. If it has indented children, represent it as an optional inline object type.
   - A bare parent member with indented children becomes a required inline object type.
   - Keep nesting and member types; do not infer a type for an ambiguous leaf with no type. Ask a focused question if it is needed for valid output.

   For example:

   ```text
   interface FooSpec
     request
       params?
         id: string
     response
       status: HttpStatus
       body: HttpBody
   ```

   becomes:

   ```typescript
   interface FooSpec {
     request: {
       params?: {
         id: string
       }
     }

     response: {
       status: HttpStatus
       body: HttpBody
     }
   }
   ```

   TypeScript interface members require a colon between each property name and its type. Semicolons between members are optional; follow the surrounding code style, and do not add redundant punctuation.

   `HttpStatus` and `HttpBody` must be available from imports or surrounding declarations; do not replace unknown types with `any` merely to make the example appear complete.

3. Convert TypeScript-like variable definitions that omit a declaration keyword into valid declarations. For example, `route: svc.Route = expression` becomes `const route: svc.Route = expression`. Choose `const` unless reassignment is shown or required; use `let` only when the code demonstrates reassignment. Preserve an existing declaration keyword.

4. A typed name with no initializer, such as `app: svc.App`, is not a valid ordinary variable declaration. If it clearly represents an externally provided, compile-time-only binding in a module-level snippet, use `declare const app: svc.App;`. Otherwise ask how it is initialized or supplied; do not invent a runtime value.

5. Produce valid TypeScript syntax: use braces for interfaces and blocks, one colon per interface property to separate its name and type, and balanced delimiters. Use semicolons only as appropriate for the surrounding style. Prefer two spaces per indentation level while preserving the source's blank lines and relative layout.

6. Preserve identifiers, expressions, types, and behavior. Use imports and declarations available in the provided context. Do not invent API shapes, implementations, or substitute `any` just to make the output appear complete. If standalone compilation is requested, resolve referenced names from the supplied project/context; when required information is absent, ask a focused question or clearly state the missing dependencies rather than claiming the code compiles.

7. Return the requested code as a `typescript` fenced block unless the user asks for a file or a different format. Keep any assumptions or unresolved compile dependencies outside the code block and concise.

8. Preserve comments and blank lines at their original relative positions and counts, including within interfaces, between code sections, and at the beginning or end of the snippet. Do not remove empty lines as a formatting cleanup or trim the snippet before placing it in a code fence.

9. Some common translation examples  
   - To `Record<>` type
   ```text
      otherResponses
       [status: HttpStatus]
         status: number
   ```
   Compiles into:
   ```typescript
    {
      otherResponses: Record<HttpStatus, {
        status: number
      }>
    }
    ```
   - Or `class Route<S : RouteSpec>` compiles into `class Route<S extends RouteSpec>`

# Output

Present the output in the following way:

1. Print into console for overview and wait for prompt if it's OK
2. When continued, try to place the snippet into `/tmp` FS path as following:
   - ask for confirmation first
   - filepath: `/tmp/.ssn/{name}.{DDMMYY-HHMMSS}.ts`
   - get the snippet `{name}` from prompt (if presented) or default to "snippet" literal
