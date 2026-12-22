# Import samples

Sample files for Studio's external-spec importer (`Ctrl+Shift+L`). Every file describes the fictional **harbor-orders** app in `app/`. Names, hosts and values are made up: domains use `example.com`, there are no keys, account IDs or IPs.

## Supported scope

Findings from reading `animark-web` at `origin/main` **6e903de** (read-only, via `git show` / `git grep`; nothing was run in that repo). Paths are relative to the `animark-web` root.

The importers live in `src/features/*-import/`, not in `src/import/`. `src/import/` only holds the shared model, emitters and layout fitting. The entry point is `src/features/unified-import/importExternalSpec.ts`.

### Detection

| Rule | Where |
| --- | --- |
| Input over 512K characters (`512 * 1024` = 524288) is refused before sniffing: `INPUT_TOO_LARGE` | `src/shared/security/inputLimits.ts:5`, `src/features/unified-import/importExternalSpec.ts:249` |
| Sniffer reads only the first 128K characters | `src/features/unified-import/SpecFormatSniffer.ts:19` |
| Input starting with `{` or `[` is scanned as JSON (top-level keys, depth 16); anything else as lines | `SpecFormatSniffer.ts:157`, `:248`, `:298` |
| Extension hints: `.prisma .graphql .gql .sql .ddl .tf .tfstate .mmd .mermaid .d2 .puml .plantuml .pu`. `.yaml/.yml/.json` carry no hint: content decides | `SpecFormatSniffer.ts:69` |
| File picker / drop accepts `.yaml .yml .json .prisma .sql .ddl .graphql .gql .tf .tfstate .mmd .d2 .puml .txt`; any other name (including no extension) gets "Unsupported file type" | `src/features/studio/lib/import-dialog.ts:91` |
| OpenAPI: top-level `openapi: 3.x` detects it, but the parser accepts only 3.0 / 3.1 (`UNSUPPORTED_VERSION` otherwise) | `SpecFormatSniffer.ts:248`; `src/features/openapi-import/OpenApiParser.ts:286` |
| AsyncAPI: top-level `asyncapi: 2.x` or `3.x` | `SpecFormatSniffer.ts:157`, `:248`; `src/features/asyncapi-import/AsyncApiParser.ts:413` |
| Kubernetes: top-level `apiVersion` + `kind` (JSON or YAML) | `SpecFormatSniffer.ts:157`, `:248` |
| CloudFormation: `AWSTemplateFormatVersion`, or `Resources` plus an `AWS::` type | same |
| Terraform: HCL `resource` / `provider` / `module` / `terraform {` block (high), `data` / `variable` / `output` only (medium); state = `version` 3 or 4 + `resources`; plan = `format_version` + `planned_values` / `resource_changes` / `configuration` | same |
| Trace: `resourceSpans` (OTLP), `data` + `spans` (Jaeger), `traceId` + `spanId` (Zipkin, medium) | `SpecFormatSniffer.ts:157` |
| Prisma: `datasource` / `generator` block, or `model` + `@id` / `@relation` / `@@` | `SpecFormatSniffer.ts:248` |
| SQL: first word `CREATE TABLE`, `CREATE TYPE ... ENUM`, `ALTER TABLE ... ADD CONSTRAINT` (high); other `ALTER` / `CREATE INDEX` (medium) | `SpecFormatSniffer.ts:205-209`, `:248` |
| GraphQL: `type` / `interface` / `input` / `union` / `schema` (high; medium if Prisma or SQL signatures are also present); `enum` / `scalar` only is low | `SpecFormatSniffer.ts:248` |
| Mermaid / PlantUML / D2 are sniffed last. D2 is the weakest guess (any `a -> b` line) and is used only when nothing else matched | `SpecFormatSniffer.ts:298`; `src/features/compat-import/CompatFormatSniffer.ts:81` |

### Formats and views

The first view is the default. Only formats with more than one view show the **Target diagram view** list (`isViewSwitchable`, `SpecFormatSniffer.ts:63`). View table: `SpecFormatSniffer.ts:28`.

| Format | Views | Notes |
| --- | --- | --- |
| OpenAPI | sequence, architecture | With no view chosen and more than 3 operations, the default becomes architecture (`importExternalSpec.ts:59`) |
| AsyncAPI | architecture, sequence | |
| GraphQL | class, er | |
| Prisma | er | |
| SQL DDL | er | At most 512 statements (`src/features/sql-import/limits.ts:8`) |
| Terraform, CloudFormation, Kubernetes | architecture, blastradius | |
| Trace JSON | tracing | OTLP, Jaeger and Zipkin v2 are all read (`src/features/trace-import/TraceJsonParser.ts:104`) |
| Mermaid | decided by content: flowchart, sequence, state, er, class | No view list |
| PlantUML | decided by content: sequence, component, architecture | No view list |
| D2 | decided by content: flowchart or architecture | No view list |

### Options (`src/features/studio/components/import/ImportDialog.tsx`)

| Option (UI label) | Shown for | Default | Line |
| --- | --- | --- | --- |
| Operation / channel / failure source (`import-opt-selection`) | any format whose result has selectables: OpenAPI operations, AsyncAPI channels / operations, Terraform / CloudFormation / Kubernetes failure source (blastradius) | Automatic | `:384` |
| Target diagram view (`import-opt-view`) | switchable formats | per format | `:380` |
| Collapse junction tables (`import-opt-collapse`) | SQL DDL | on | `:71`, `:390` |
| Include root operations (`import-opt-graphql-ops`) | GraphQL | on for the class view, off for the ER view | `:127`, `:393` |
| Show all columns, Draw enums / inputs / unions as cards | SQL, Prisma, GraphQL | off | `:391-392` |
| Annotate semantics and main-path flow (`import-opt-annotate`) | all | on | `:70`, `:394` |

The docs call the last one **Visual enhancement**; the Studio label is "Annotate semantics and main-path flow" (`src/features/studio/i18n/en.ts:644`).

### Mermaid and PlantUML

- Mermaid recognised: `flowchart` / `graph`, `sequenceDiagram`, `stateDiagram` / `stateDiagram-v2`, `erDiagram`, `classDiagram` (`CompatFormatSniffer.ts:99-110`). Leading `%%` comment lines and `---` front matter are skipped (`:20-43`).
- Mermaid refused with hint `MERMAID_OTHER`: `gantt`, `pie`, `journey`, `gitgraph`, `mindmap`, `timeline`, `quadrantchart`, `sankey`, `requirementdiagram`, `c4context`, `block` (`:8`, `:111`). Any other first line (for example `xychart-beta`) is simply `UNRECOGNIZED_FORMAT`.
- A bare `flowchart` / `graph` followed by `node ` or `box ` lines is treated as Animark DSL and refused (`:101`).
- Mermaid flowchart lines starting `style`, `classDef`, `class`, `linkStyle`, `click`, `direction` are skipped with a `STYLE_IGNORED` warning (`src/features/compat-import/MermaidTranspiler.ts:252`, `:310`).
- PlantUML needs `@startuml` as the first line. Recognised: sequence (participants and messages), and component / deployment graphs. Declaring any of `package node cloud frame rectangle folder component interface namespace artifact` or a `[Name]` makes it a graph; `participant`, `alt`, `loop`, `activate`... make it a sequence; a bare arrow with nothing else is a sequence (`CompatFormatSniffer.ts:56-79`).
- A graph becomes `architecture` if it uses `node`, `cloud`, `database`, `queue` or `storage`, otherwise `component` (`PlantUmlTranspiler.ts:292`, `src/features/compat-import/importCompatDiagram.ts:61`). **There is no use-case diagram type**: `usecase` and `actor` are drawn as component nodes.
- PlantUML with a `[*]` marker (state diagrams) is refused: `UNRECOGNIZED_FORMAT`, hint `PLANTUML_UNSUPPORTED` (`CompatFormatSniffer.ts:73`). There is no PlantUML activity, class or ER support, and no rule that reacts to the word `stop`.
- Caps for static diagrams: 250 elements, 500 edges, nesting 32 (`src/features/compat-import/CompatText.ts:5-12`).

### Differences from the docs site migration guide

The page is `src/features/docs/data/pages/migration-guide.ts`.

1. **`stop` in PlantUML (guide, line 197).** The guide says a `stop` in a message makes the file read as an activity diagram. The importer has no such rule: `grep -i -w stop` over `src/import` and every `src/features/*-import` finds only an unrelated loop variable. The guide is probably describing the editor's paste routing, not this importer. `edge-cases/plantuml-stop-word.puml` tests it.
2. **Mermaid `style` / `linkStyle` / `click` (guide, line 197).** The guide says they "appear as stray text" and must be deleted. The importer skips them with a `STYLE_IGNORED` warning. `edge-cases/mermaid-flowchart-with-style.mmd` tests it.
3. **PlantUML coverage (guide table, lines 116-121).** The table marks flowchart / activity, class, state and ER as "Yes" for PlantUML. The importer supports only sequence, component and deployment; state is refused outright. "Use case" is drawn as a component diagram.
4. **Mermaid types with no diagnostic.** The guide lists `ishikawa-beta`, `fishbone-beta` and `architecture-beta` as unsupported. They are not in `MERMAID_OTHER`, so the importer gives a plain `UNRECOGNIZED_FORMAT` without the Mermaid hint (and a file full of `-->` lines could be guessed as D2).
5. **Dialog wording.** The guide says `Import External Spec…`, `Load into editor`, `Visual enhancement`. Outside the docs pages, none of those strings exist in `src` at this commit. The dialog title is "Import", the confirm button is "Import" with "Import into: New project / Replace current diagram", and the switch is "Annotate semantics and main-path flow". The shortcut `Ctrl+Shift+L` does match (`ImportDialog.tsx:35`).
6. **Kubernetes input.** The guide lists YAML only; JSON manifests are also detected.
7. **Limits.** The guide says 512K characters, which is right for the dialog. The Terraform / CloudFormation / Kubernetes (5,000,000, `iac-import/limits.ts:4`) and trace (20,000,000, `TraceJsonParser.ts:10`) importers have larger limits of their own, but the unified entry refuses anything over 512K first, so they cannot be reached from Studio.
8. **OpenAPI 3.2 / unknown 3.x.** Detection says OpenAPI with high confidence, then the parser fails with `UNSUPPORTED_VERSION`. The guide does not mention the 3.0 / 3.1 limit.

## Files

"Expected detection" was checked by running the real `sniffExternalSpec` (copied from `6e903de` into a scratch directory) on every file with its file name. The conversion results (counts, diagram type) come from reading the source and are not machine-checked.

| File | Format | Expected detection | Views to try | What to test |
| --- | --- | --- | --- | --- |
| `openapi/orders-api.yaml` | OpenAPI 3.0.3 | OpenAPI, high | sequence (default), architecture | Operation selector: `createOrder`, `listOrders`, `getOrder`, `cancelOrder`, `getCustomer`; `$ref`s into `components`; 5 operations, so the default is architecture with a "VIEW_AUTO" note |
| `openapi/orders-api.json` | OpenAPI 3.0.3 | OpenAPI, high | same | Same API as JSON; result must match the YAML |
| `asyncapi/order-events-v2.yaml` | AsyncAPI 2.6 | AsyncAPI, high | architecture (default), sequence | 3 channels (`publish` / `subscribe`); channel selector |
| `asyncapi/order-events-v3.yaml` | AsyncAPI 3.0 | AsyncAPI, high | same | 3 channels and 3 operations (`action: send` / `receive`); operation selector |
| `graphql/schema.graphql` | GraphQL SDL | GraphQL, high | class (default), er | **Include root operations**: on adds Query / Mutation / Subscription; also interface, enum, union, input |
| `prisma/schema.prisma` | Prisma | Prisma, high | er | Copy of `app/prisma/schema.prisma`; 1-to-many, 1-to-1 |
| `prisma/schema-m2m.prisma` | Prisma | Prisma, high | er | Explicit join model `ProductCategory` with a composite key |
| `sql/schema.sql` | PostgreSQL DDL | SQL DDL, high | er | **Collapse junction tables**: `product_categories` becomes a many-to-many link when on, stays a table when off |
| `sql/schema.ddl` | PostgreSQL DDL | SQL DDL, high | er | Identical content; extension `.ddl` must be accepted and detected |
| `terraform/main.tf` | Terraform HCL | Terraform, high | architecture (default), blastradius | VPC, 2 subnets, load balancer, ECS cluster and service, RDS, ElastiCache, SQS, with references; blastradius needs a failure-source choice (try `aws_db_instance.orders`) |
| `terraform/terraform.tfstate` | Terraform state v4 | Terraform, high | same | Same resources from state; no real IDs |
| `cloudformation/stack.yaml` | CloudFormation | CloudFormation, high | architecture, blastradius | `Ref`, `Fn::GetAtt` (long form, so the JSON twin is identical) |
| `cloudformation/stack.json` | CloudFormation | CloudFormation, high | same | JSON twin of the YAML |
| `kubernetes/manifests.yaml` | Kubernetes, 4 documents | Kubernetes, high | architecture, blastradius | Ingress → Service → Deployment, Deployment → ConfigMap (`envFrom`) |
| `mermaid/flowchart.mmd` | Mermaid | Mermaid, high | flowchart | `subgraph`, decision, database and subroutine shapes, edge labels |
| `mermaid/sequence.mmd` | Mermaid | Mermaid, high | sequence | `alt` / `else`, actor |
| `mermaid/state.mmd` | Mermaid | Mermaid, high | state | `[*]` start / end, labelled transitions |
| `mermaid/er.mmd` | Mermaid | Mermaid, high | er | Relationship cardinalities, attribute keys |
| `mermaid/class.mmd` | Mermaid | Mermaid, high | class | `<<interface>>`, inheritance / realisation, labelled uses |
| `d2/architecture.d2` | D2 | D2, medium (high when dropped as `.d2`) | architecture (it has shapes and containers) | Nested containers, `shape: cylinder` / `queue` / `cloud` / `person`, dotted paths like `harbor.data.db` |
| `plantuml/sequence.puml` | PlantUML | PlantUML, high | sequence | `alt` / `else`, `database` participant |
| `plantuml/component.puml` | PlantUML | PlantUML, high | component | `package`, `[Name] as Alias` |
| `plantuml/usecase.puml` | PlantUML | PlantUML, high | component | No use-case type: `rectangle` + `usecase` + `actor` are drawn as a component diagram |
| `plantuml/deployment.puml` | PlantUML | PlantUML, high | architecture | `node` / `database` / `queue` / `cloud`. The sniffer *predicts* component; the final result is architecture, so trust the result's diagram type |
| `otlp/trace.json` | OTLP JSON | Trace, high | tracing | 10 spans, 4 services, parent / child links, one error span (`SELECT stock FOR UPDATE`, deadlock) |

### Edge cases (`edge-cases/`)

Every file opens with a comment stating its expected result.

| File | Expected |
| --- | --- |
| `mermaid-pie.mmd` | Not supported. Pasted: "The format could not be detected". Dropped as `.mmd` the extension alone shows Mermaid at low confidence, and the import still fails (`UNRECOGNIZED_FORMAT`, hint `MERMAID_OTHER`) |
| `mermaid-flowchart-with-style.mmd` | Mermaid flowchart imports; the `style` / `linkStyle` / `click` / `classDef` / `class` lines are skipped with a warning and leave no stray nodes |
| `plantuml-stop-word.puml` | Imports as a sequence diagram; `stop` in the messages changes nothing |
| `openapi-no-extension` | Pasted: detected as OpenAPI from content. Dropped or uploaded: refused by the file picker ("Unsupported file type") |
| `malformed-openapi.yaml` | Detected as OpenAPI, then fails with "could not read this content (INVALID_SYNTAX)", pointing near line 13 / 14 |
| `sql-oversize-512k.sql` | 524289 characters (one over the limit): "The input is too large (over 512K characters)". Nothing detected. Generated by a script; the filler is `CREATE TABLE filler_NNNNN (...)` lines padded with `-` to the exact length |

The oversize file was generated with a short Node script that appends `CREATE TABLE filler_00000 (id uuid PRIMARY KEY, label varchar(64) NOT NULL, note text);` lines under a 3-line comment header and pads the last line with `-` until the string length is exactly 524289. The script is not kept in the repo.

## Format validation

These samples were validated with throwaway tools installed under a temporary directory (not in this repo):

- YAML / JSON: parsed with the `yaml` package and `JSON.parse`; the JSON twins were checked to be structurally identical to their YAML sources.
- OpenAPI: `@redocly/cli lint` (default ruleset) on both files, 0 errors, 0 warnings.
- AsyncAPI: `@asyncapi/parser` on both files, no errors.
- GraphQL: `graphql` `buildSchema`.
- Prisma: `prisma validate` (6.x) on both files.
- OTLP: JSON parse plus a hand-written check of the `resourceSpans` → `scopeSpans` → `spans` shape (32-hex trace ID, 16-hex span IDs, nanosecond string times, no dangling parents).

Terraform, CloudFormation, Kubernetes, SQL and the static diagram files were not run through their own tools; they were checked for syntax (HCL by eye, YAML and JSON by parser) and by the importer's sniffer.

## Manual test checklist

Open Studio and choose the import dialog with `Ctrl+Shift+L` (the dialog is titled "Import").

For each of the three input routes, run every file in the table above:

- [ ] **Paste**: paste the file's text into the source box.
- [ ] **Drop**: drag the file onto the box. Check the file types listed in the box's hint are accepted, and that `openapi-no-extension` is refused.
- [ ] **Sample**: pick an entry from the **Sample** list (these are the built-in samples, not these files; check each category still loads and imports).

For every file:

- [ ] **Format detection**: "Detected format" and the confidence match the table. Switching **Format** to another value shows a sensible error (`FORMAT_MISMATCH` or a parse error), and **Auto-detect** returns to the original.
- [ ] **Target diagram view**: the list appears only for formats with several views (OpenAPI, AsyncAPI, GraphQL, Terraform, CloudFormation, Kubernetes). Each view produces a diagram; Mermaid, PlantUML and D2 have no list.
- [ ] **Operation / channel / failure source**: OpenAPI lists its 5 operations; AsyncAPI lists channels / operations; Terraform, CloudFormation and Kubernetes list failure sources in the blastradius view. Picking one redraws the diagram.
- [ ] **Options**:
  - [ ] SQL: **Collapse junction tables** on and off changes how `product_categories` is drawn.
  - [ ] GraphQL: **Include root operations** on and off adds / removes Query, Mutation, Subscription. Check the default flips with the view (on for class, off for ER).
  - [ ] **Annotate semantics and main-path flow** on and off adds / removes roles, status colours and particles.
  - [ ] **Show all columns** and **Draw enums / inputs / unions as cards** on SQL, Prisma and GraphQL.
- [ ] **Summary and diagnostics**: entity and connection counts look right; warnings (for example `STYLE_IGNORED`, `VIEW_AUTO`, `JUNCTION_COLLAPSED`) are readable; clicking a diagnostic with a line number jumps to that source line.
- [ ] **Import**: with "New project" and with "Replace current diagram", the result opens in the editor and passes the editor's validation with no errors.

Edge cases:

- [ ] `mermaid-pie.mmd`: clear "could not be detected" message, no diagram.
- [ ] `mermaid-flowchart-with-style.mmd`: imports; style lines skipped; no stray nodes.
- [ ] `plantuml-stop-word.puml`: imports as a sequence diagram.
- [ ] `openapi-no-extension`: paste detects OpenAPI; drop is refused with a clear message.
- [ ] `malformed-openapi.yaml`: error names the parser failure and a line number near 13 / 14.
- [ ] `sql-oversize-512k.sql`: "over 512K characters" message; the editor stays responsive.
- [ ] The error text in every edge case says what to do next (pick a format, trim the input, fix line N).
