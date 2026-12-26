# Deployment

**Public Vercel target:** set the project root to `lab`, framework Other, no install/build command, output directory `.`. This static interactive simulation never fetches external websites. No secrets or paid infrastructure are needed.

**Local full cluster:** copy `.env.example` to `.env`, configure secrets and run `docker compose up -d --build`. Access the dashboard on localhost only; scale local workers with `docker compose up -d --scale worker=3`. For monitoring use the monitoring profile. Do not expose the local cluster or legacy serverless API publicly without independent authorization, security, persistence and quota validation.

The original root-level serverless preview is retained for development and is not the public deployment.
