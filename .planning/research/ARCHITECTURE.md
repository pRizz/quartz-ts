# Architecture Research

**Domain:** macOS input automation and global event monitoring library
**Researched:** 2026-02-21
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    TypeScript Surface Layer                 │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐    ┌──────────────────────────────┐   │
│  │ Library API      │    │ CLI (`quartz-ts`,`qz`,`qzts`)│   │
│  └────────┬─────────┘    └──────────────┬───────────────┘   │
├───────────┴──────────────────────────────┴───────────────────┤
│                  Node-API Binding Layer (thin)              │
│              argument marshalling + error mapping           │
├─────────────────────────────────────────────────────────────┤
│                 Native Core Layer (C-first)                 │
│  ┌────────────┐ ┌────────────┐ ┌─────────────┐ ┌─────────┐  │
│  │ Context    │ │ Input API  │ │ Tap Engine  │ │ Perms   │  │
│  │ handles    │ │ mouse/kbd  │ │ cb + buffer │ │ checks  │  │
│  └─────┬──────┘ └─────┬──────┘ └──────┬──────┘ └────┬────┘  │
│        │              │                │             │       │
│  ┌─────┴──────────────────────────────────────────────────┐   │
│  │ Minimal ObjC glue (.m): run loop thread orchestration │   │
│  └────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│            Apple Framework Layer (CoreGraphics/AX)          │
│   CGEvent*, CGEventTap*, CFRunLoop, AXIsProcessTrusted*     │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `qz_ctx_t` | Process-wide native context and lifecycle root | Opaque C struct with explicit create/destroy and immutable config |
| `qz_input_*` | Mouse/keyboard synthesis operations | C wrappers over `CGEventCreate*`, field setters, `CGEventPost` |
| `qz_tap_t` | Event tap lifecycle and state machine | C handle + explicit state transitions + timeout disable recovery |
| Tap dispatch | Callback and buffered drain delivery | Lock-free or mutex-protected bounded queue plus callback queue |
| Permission module | Preflight/request/diagnose API | `CGPreflight*`, `CGRequest*`, `AXIsProcessTrustedWithOptions` |
| N-API binding | JS boundary and error/type mapping | Thin glue only, no business logic |
| TS API + CLI | Ergonomic, typed, hard-to-misuse public surface | State-typed session objects + Commander-based CLI |

## Recommended Project Structure

```
native/
├── include/
│   └── quartz_ts.h              # stable public C ABI (opaque handles only)
├── src/
│   ├── core/                    # context, lifecycle, errors, logging
│   ├── input/                   # mouse/keyboard synthesis
│   ├── tap/                     # tap creation, state machine, queues
│   ├── perms/                   # permission preflight/request/diagnostics
│   └── runtime/                 # minimal ObjC run loop/thread glue (.m)
├── binding/
│   └── napi.c                   # Node-API wrappers
└── test/
    ├── unit/                    # C-level state machine + normalization tests
    └── integration/             # opt-in permission-gated integration tests

packages/
└── quartz-ts/
    ├── src/
    │   ├── api/                 # typed library API
    │   ├── internal/            # private wrappers around native bindings
    │   ├── cli/                 # command handlers and formatters
    │   └── errors/              # typed error classes and mapping
    ├── bin/
    │   ├── quartz-ts            # main binary
    │   ├── qz                   # alias
    │   └── qzts                 # alias
    └── test/
        ├── unit/
        └── integration/

docs/
├── architecture/
├── permissions/
└── troubleshooting/

scripts/
└── doctor/                      # prerequisite checks and diagnostics helpers
```

### Structure Rationale

- **`native/include` as strict boundary:** keeps ABI stable and independent from ObjC/TS implementation details.
- **Dedicated `tap` and `runtime` modules:** isolates concurrency complexity from input synthesis logic.
- **Single package `packages/quartz-ts`:** aligns with decision to ship library and CLI binaries from one npm artifact.
- **Separate `docs/permissions` and `scripts/doctor`:** permission and install friction are central to project success.

## Architectural Patterns

### Pattern 1: Opaque Handles + Explicit Lifecycle

**What:** Public C API exposes only opaque pointers and lifecycle functions.
**When to use:** All long-lived resources (`qz_ctx_t`, `qz_tap_t`, future stream/session handles).
**Trade-offs:** Slightly more boilerplate, much stronger misuse resistance.

**Example:**
```c
qz_status_t qz_tap_create(qz_ctx_t *ctx, const qz_tap_config_t *cfg, qz_tap_t **out);
qz_status_t qz_tap_start(qz_tap_t *tap);
qz_status_t qz_tap_stop(qz_tap_t *tap);
qz_status_t qz_tap_destroy(qz_tap_t *tap);
```

### Pattern 2: Dual Delivery for Event Taps

**What:** Offer callback mode and buffered drain mode simultaneously.
**When to use:** Needed for both low-latency handlers and script/poll workflows.
**Trade-offs:** More internal complexity; requires explicit ordering/backpressure policy.

**Example:**
```c
qz_status_t qz_tap_set_callback(qz_tap_t *tap, qz_tap_callback_t cb, void *user_data);
qz_status_t qz_tap_drain(qz_tap_t *tap, qz_event_t *out, size_t cap, size_t *count);
```

### Pattern 3: Typed Session States in TypeScript

**What:** Represent `ConfiguredTap`, `RunningTap`, and `StoppedTap` as distinct types.
**When to use:** APIs with legal/illegal operation boundaries.
**Trade-offs:** More types/classes; significantly fewer runtime misuse errors.

## Data Flow

### Input Synthesis Flow

```
CLI/API call
    -> TS validation + typed config
    -> N-API marshalling
    -> C input module builds CGEvent
    -> permission check gate
    -> CGEventPost
    -> structured result/error back to TS
```

### Event Tap Flow

```
start tap
    -> C creates CFMachPort via CGEventTapCreate
    -> run loop source attached on dedicated thread
    -> tap callback normalizes event
    -> fan-out:
         (a) callback queue delivery
         (b) bounded buffer enqueue
    -> consumer drains or receives callback
```

### Key Data Flows

1. **Permission-gated operations:** preflight before post/listen operations, with explicit request path and typed failures.
2. **Tap health and recovery:** detect `kCGEventTapDisabledByTimeout`/`kCGEventTapDisabledByUserInput`, surface status, optionally re-enable by policy.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Single automation script | Default bounded buffer and single tap thread are sufficient |
| Multiple concurrent tap consumers | Add configurable queue capacity and callback fan-out controls |
| High event rates (typing/mouse storms) | Keep callback constant-time, move heavy processing off tap thread |

### Scaling Priorities

1. **First bottleneck:** tap callback doing too much work; fix by normalization-only callback and async delivery.
2. **Second bottleneck:** drain buffer overflow under bursty input; fix by overflow strategy (`drop-oldest` or `drop-newest`) plus metrics.

## Anti-Patterns

### Anti-Pattern 1: Mixed Ownership Across Layers

**What people do:** TS/JS stores raw native pointers or manually frees resources.
**Why it's wrong:** Leads to double-free/use-after-free and invalid state transitions.
**Do this instead:** Keep ownership in native handles; expose only safe high-level tokens/types in TS.

### Anti-Pattern 2: Business Logic in N-API Glue

**What people do:** Add lifecycle, permission, and retry logic in binding layer.
**Why it's wrong:** Duplicates logic and breaks ABI layering.
**Do this instead:** Keep all decisions in C core; binding only marshals calls and maps errors.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| CoreGraphics Event Services | Direct C API calls | Primary interface for event creation/posting and taps |
| Accessibility trust APIs | Direct C API calls | Needed for trust diagnostics and prompt options |
| Node runtime (Node-API) | C ABI binding | Stable addon interface for TS consumers |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| TS API <-> N-API | function call boundary | No business logic in binding |
| N-API <-> C core | C structs + status codes | Keep deterministic and testable |
| C core <-> ObjC runtime glue | internal C function contracts | ObjC hidden from public headers |
| Tap thread <-> consumer | queue + callback dispatch | Preserve ordering and avoid blocking tap thread |

## Sources

- CoreGraphics event/tap APIs: https://developer.apple.com/documentation/coregraphics/cgevent
- Event tap creation API: https://developer.apple.com/documentation/coregraphics/cgeventtapcreate
- Accessibility trust API: https://developer.apple.com/documentation/applicationservices/1462085-axisprocesstrustedwithoptions
- Node-API docs: https://nodejs.org/api/n-api.html
- Node-gyp prerequisites: https://github.com/nodejs/node-gyp#installation
- Local SDK header verification (macOS SDK 26.2): `CGEvent.h`, `CGEventTypes.h`, `AXUIElement.h`

---
*Architecture research for: quartz-ts*
*Researched: 2026-02-21*
