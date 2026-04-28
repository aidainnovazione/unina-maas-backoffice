# maas-backoffice

Admin portal for the MaaS (Mobility as a Service) platform. A single Nx workspace containing **two apps**:

| App | Tech | Purpose |
|---|---|---|
| `apps/backoffice-fe` | Angular 19, Material 19, Apollo GraphQL, ag-Grid, MapLibre, Monaco, ECharts, ngx-translate | Operator/admin web UI |
| `apps/backoffice-be` | Go (Echo) | Reverse-proxy + Casdoor OAuth2 gatekeeper that routes the UI to the back-end microservices and serves the SPA bundle |

The Go backend authenticates the user via Casdoor OIDC, then forwards authenticated calls to upstream services (`trip-manager`, `poi-manager`, `otp-builder`, `ticket-manager`, …) declared in `configuration.yaml`.

## Tech stack

- **Frontend:** Angular 19, Angular Material, Apollo Client (GraphQL), ag-Grid, MapLibre GL, Monaco editor, ECharts, ngx-toastr, angular-oauth2-oidc, TailwindCSS 3
- **Backend:** Go 1.x with Echo, Casdoor Go SDK, Zap logging, Viper config
- **Build:** Nx 21 (TypeScript 5.7), goreleaser for backend release artifacts

## Repository layout

```
apps/
  backoffice-fe/             Angular SPA (entry: src/main.ts)
    src/app/                 App shell + routing
    src/assets/              Static assets
  backoffice-be/             Go backend
    cmd/main.go              Entrypoint
    cmd/res/configuration.yaml   Default config (placeholders only)
    docker/                  Dockerfile + docker config overlay
    internal/
      controllers/           HTTP routing (config, health, reverse-proxy)
      middleware/             Auth, logger, static, skipper, revproxy
      config/                Viper config structs
    pkg/
      casdoor/               Casdoor JWT verification helpers
      logger/                Zap wrappers
libs/                        Frontend Nx libraries
  alerts/                    Alerts management
  otp-manager/               OpenTripPlanner config & graph builder UI
  pb/                        Generated TypeScript from .proto
  poi/                       Points of Interest
  report/                    Reports / analytics
  shared/                    Cross-cutting UI + utilities
  survey/                    Survey management
  ticket-manager/            Ticket management
  trip/                      Trip management
proto/                       Protobuf definitions (TS generated into libs/pb)
.goreleaser.yaml             Backend release config
Makefile                     proto / sqlc / build (UI + backend) targets
nx.json                      Nx workspace config
```

## Quickstart

### Prerequisites

- Node.js 20+ and npm
- Go 1.22+ (for the backend)
- A running Casdoor instance (or equivalent OIDC provider) — you can spin one up via [`../maas-docker-compose`](../maas-docker-compose)
- The upstream services running locally (`trip-manager`, `poi-manager`, `otp-builder`, `ticket-manager`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure

```bash
cp .env.example .env
# fill in your Casdoor URL, client_id, client_secret
```

Then edit `apps/backoffice-be/cmd/res/configuration.yaml` — replace the `REPLACE_ME` placeholders for `clientId` and `clientSecret`, and set the Casdoor URLs to your provider.

### 3. Run the frontend (dev mode)

```bash
npx nx serve backoffice-fe
# http://localhost:4200
```

### 4. Run the backend

```bash
make be                # build the Go binary
./apps/backoffice-be/cmd/backoffice-be
# http://localhost:8080  (also serves the built SPA from /web)
```

### 5. Build everything for production

```bash
make build             # ui + backend
```

## Configuration

### Backend — `apps/backoffice-be/cmd/res/configuration.yaml`

| Section | Purpose |
|---|---|
| `service` | Bind port, allowed CORS origins, static-file path, TLS, title |
| `authentication.oauth2` | Casdoor / OIDC: `issuer`, `loginUrl`, `logoutUrl`, `jwksUrl`, `clientId`, `clientSecret`, `redirectUri`, `tokenEndpoint`, claim mappings |
| `uiSettings` | Logo / favicon paths surfaced to the SPA |
| `clients` | Upstream services. Each entry: `url`, `pathPrefix`, `authentication: true/false`, optional `skipPaths`. The backend reverse-proxies `/<pathPrefix>/...` to `<url>/...` with the Bearer token preserved |

### Frontend

The SPA fetches its runtime config from `GET /api/config` (served by the backend). No build-time secrets are baked into the bundle.

## Nx commands

```bash
# Frontend dev server
npx nx serve backoffice-fe

# Frontend production build
npx nx build backoffice-fe --configuration=production

# Lint
npx nx lint backoffice-fe

# Test
npx nx test backoffice-fe

# Show project graph
npx nx graph
```

### Generate a new library

```bash
npx nx generate @nx/angular:library \
  --directory=libs/<domain>/<lib> \
  --name=<lib> \
  --importPath=@<domain>/<lib> \
  --skipTests=true
```

## Codegen

```bash
make proto             # regen TypeScript from proto/*.proto into libs/pb/
make sqlc-generate     # regen Go from SQL (if any DB queries are added to the backend)
```

## Release

```bash
make release           # goreleaser snapshot for the Go backend
```

## License

See [`LICENSE`](./LICENSE) (add one before publishing).
