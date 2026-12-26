# Distributed Crawler

A permitted adaptation of an existing Go distributed crawling project, with a redesigned browser-based scheduling lab. The MIT copyright and permission notice is preserved in [LICENSE](LICENSE). The imported backend and historical reports are not claims of new authorship or independently verified production performance.

## Public scheduling lab

Live demo: https://distributed-crawler-omika.vercel.app/

The Vercel deployment runs a deterministic, local-in-browser simulation over a bundled fictional site graph. Configure a page budget, depth, concurrency, choose a scenario, observe queue processing, retries, robots exclusions and deduplication, inspect records, and export the results. It makes no outbound crawling requests, does not use persistent workers, and is not a production cluster.

## Local cluster

The imported Go coordinator, Redis frontier, PostgreSQL index, worker processes, CLI, monitoring configuration and legacy UI remain available for local development. Use only sites you own or have authorization to crawl. Keep local services private, configure administrative authentication, and do not expose the legacy serverless endpoints anonymously.

```sh
cp .env.example .env
docker compose up -d --build
```

Open http://localhost:8080. See [Architecture](docs/ARCHITECTURE.md) and [Deployment](docs/DEPLOYMENT.md). Original test and audit reports describe the upstream snapshot, not new verification.

## Tests

```sh
npm test
npm run lint
npm run build
cd lab
npm test
```

Vercel production uses only the `lab/` directory. No Go or legacy API routes are published by that project.


## Multi-page public workspace

Public routes: `/`, `/scheduler/`, `/index-records/`, `/activity/`, `/compare/`, `/architecture/`. The fixture run is retained in session storage for this tab; comparisons measure scheduling ticks, not real network performance.
