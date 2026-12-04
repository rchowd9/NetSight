# NetSight system design

## Current deployment

The current application is a single-node network monitor. The browser polls the
FastAPI service every two seconds. FastAPI starts packet capture and anomaly
detection workers in its lifespan; those workers and the API share process-local
statistics, packet history, and detector state.

```mermaid
flowchart LR
    Browser[React dashboard] -->|HTTP polling| API[FastAPI process]
    API --> Capture[Scapy capture worker]
    Capture --> NIC[Monitored network interface]
    Capture --> Stats[In-memory statistics and packet history]
    Capture --> Detector[Anomaly detector]
    API --> Stats
    API --> Detector
```

`GET /health` reports that the API process is responding. It does not assert that
packet capture is active; capture status and errors are reported by `GET /stats`.

## Reverse proxy

Nginx in [`nginx/netsight.conf`](../nginx/netsight.conf) provides a public HTTP
entry point, forwards requests to the API, and retries eligible failures. With
one active upstream it is a reverse proxy; Nginx's default round-robin policy
distributes requests when multiple upstream servers are enabled. Passive failure
tracking temporarily removes an upstream after repeated connection failures.

The second upstream is commented out by design. The present backend is not safe
to scale horizontally: each process starts its own capture worker and maintains
independent in-memory data. Enabling a second server now can duplicate capture
and cause successive dashboard requests to return different statistics.

## Scalable target architecture

Before enabling multiple API upstreams, split capture from the API and externalize
shared state. Run exactly one capture/detection worker for each monitored
interface; API replicas should be stateless readers/writers of the shared store.

```mermaid
flowchart LR
    Browser[React dashboard] -->|HTTPS| LB[Nginx load balancer]
    LB -->|Round robin| API1[FastAPI API replica 1]
    LB -->|Round robin| API2[FastAPI API replica 2]
    API1 --> Shared[(Shared operational state)]
    API2 --> Shared
    Capture[Single capture and detection worker] --> NIC[Monitored network interface]
    Capture --> Shared
    Control[Capture-control requests] --> Queue[Worker command channel]
    API1 --> Control
    API2 --> Control
```

The shared store must cover statistics, recent packets, alerts, detector status,
and capture-control state. Capture interface changes and resets must reach the
single worker through a command channel rather than starting a worker inside each
API process. A production design should also define worker ownership/failover,
store retention limits, authentication, TLS termination, and monitoring before
deploying multiple replicas.

## Request and failure behavior

- The dashboard calls the API through one origin; configure `VITE_API_URL` to the
  Nginx origin in production.
- Nginx distributes requests round-robin across active upstreams. It retries
  transport failures and selected 5xx responses against another available
  upstream, and uses passive failure thresholds to temporarily avoid failed
  servers.
- `GET /health` is a process liveness endpoint suitable for an external probe.
  It does not check the monitored interface or shared dependencies.
- Until the shared-state and singleton-worker changes are implemented, run one
  API upstream only. Nginx improves the deployment boundary but does not by itself
  make the current in-memory backend horizontally scalable.
