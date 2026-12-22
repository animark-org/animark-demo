# Animark demo

A small demo repository for [Animark](https://www.animark.org), diagrams as code.

## Diagrams

- `docs/architecture/checkout.animark`: the checkout request path (Web App → Orders API → Orders DB).

A GitHub Action (`.github/workflows/diagrams.yml`) lints every `.animark` file in pull requests and comments with Before / After previews.

## Sample app

`app/` holds **harbor-orders**, a fictional order and checkout service (TypeScript). Every name, endpoint and value is made up. It exists only to give Animark's "draw diagrams for your repo with AI" recipes realistic material: HTTP server, services, database, cache, queue, an external payment gateway, Prisma schema, Docker Compose, Kubernetes manifests, a deploy workflow (echo only), and `BACKLOG.md` for a Gantt chart. It is not meant to run.

Type-check with `cd app && npm install && npm run typecheck`.

## Open the diagrams

- **Studio**: open [AniMark Studio](https://www.animark.org) and paste or load the `.animark` file.
- **VS Code**: install the AniMark extension, open the `.animark` file, and use the preview.

## License

MIT, see [LICENSE](LICENSE).
