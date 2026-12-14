# When asked for a backend code walkthrough

Show changed request/response schemas or type signatures, endpoint names, and
representative payloads when they help explain an API change. Show meaningful
changes to data models and database table structure with concise model or table
definitions, including relevant relationships, keys, and constraints. Select the
contracts that matter to the change; keep the brief understandable without
requiring the reader to open the source.

## Evidence for the brief

Report relevant checks of handlers or services with real schemas and database
integration evidence for repository or migration changes. A
compiling contract is not proof of runtime status codes or transaction behavior.
Noise: regenerated clients or OpenAPI output; report them as a count.
