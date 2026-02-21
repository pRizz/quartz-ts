# Stack Research

**Domain:** macOS Quartz/CoreGraphics input and event tap library plus TypeScript CLI
**Researched:** 2026-02-21
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| C (C17) + clang | Xcode CLT current | Native ABI and Quartz/CoreGraphics interop | User requires C-first implementation with stable minimal ABI; CoreGraphics C APIs map directly into this layer. |
| CoreGraphics + ApplicationServices | macOS 15 SDK | Event creation/posting, event taps, permission checks | Official APIs expose exactly the required primitives (`CGEventCreate*`, `CGEventTapCreate`, `CGPreflight*`, `CGRequest*`, `AXIsProcessTrustedWithOptions`). |
| Objective-C (.m) internal glue | minimal/internal only | Thread, run loop, callback orchestration | Useful for clean background run loop setup and queue coordination while keeping public headers pure C. |
| Node-API (C ABI) | Node 22 baseline | Native addon bridge to JS/TS | Node-API is ABI-stable across Node versions and keeps binding thin while business logic remains in C. |
| Node.js | 22+ | Runtime floor | Matches project constraint and modern addon/tooling baseline. |
| TypeScript | 5.9.3 | Public API + CLI implementation | Strong type modeling for illegal-state prevention and ergonomic library/CLI surface. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| node-gyp | 12.2.0 | Build native addon during install | Default for source-build distribution with robust prerequisite checks. |
| commander | 14.0.3 | CLI command surface | Needed for nested subcommands (`mouse`, `keyboard`, `tap`, `permissions`, `doctor`). |
| pino | 10.3.1 | Structured logging | Use for machine-readable diagnostics and verbose debugging mode. |
| vitest | 4.0.18 | TS unit/integration testing | Test API invariants, CLI parsing, and Node-layer integrations. |
| tsup | 8.5.1 | Package build for TS outputs | Fast dual output (ESM/CJS) where needed for CLI + library packaging. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Xcode Command Line Tools | Native compiler + SDK headers | Required by node-gyp for macOS builds. |
| `xcode-select` / `xcrun` | Validate toolchain and SDK | Use in `doctor` command for actionable diagnostics. |
| npm scripts + shell helpers | Build/test/install orchestration | Keep scripts deterministic; use explicit failure messages and remediation hints. |

## Installation

```bash
# Runtime + type layer
npm install quartz-ts

# Dev dependencies for repo development
npm install -D typescript@5.9.3 vitest@4.0.18 tsup@8.5.1 \
  eslint@10.0.1 @typescript-eslint/parser@8.56.0 @typescript-eslint/eslint-plugin@8.56.0

# Native build helper (usually as dev dependency)
npm install -D node-gyp@12.2.0
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Pure C Node-API binding | `node-addon-api` C++ wrappers | Use wrapper only if C++ ergonomics become essential; currently conflicts with C-first constraint. |
| node-gyp source builds | Prebuilt binaries (`prebuild`, `node-pre-gyp`) | Add later once ABI/package matrix is stable and CI signing/notarization is mature. |
| C + minimal ObjC glue | Full Objective-C or Swift native layer | Use only if Apple API coverage forces it; otherwise raises ABI and maintenance complexity. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Direct V8/NAN APIs | Ties addon to Node/V8 internals; weak forward compatibility | Node-API C interface |
| Public headers with ObjC types | Breaks stable C ABI and non-ObjC consumers | Pure C headers + opaque handles |
| Default-on event suppression | High blast radius and permission-risky behavior | Monitor-first defaults with explicit suppression opt-in |
| Silent permission fallback | Creates false success and hard-to-debug behavior | Structured permission errors with actionable steps |

## Stack Patterns by Variant

**If operation is permission-sensitive (tap/listen/post):**
- Preflight permission first using `CGPreflight*`/`AXIsProcessTrustedWithOptions`
- Request only when user explicitly asks (or first-use flow demands it)
- Return typed errors with next-step guidance

**If operation is long-running (event taps):**
- Run tap + CFRunLoop on dedicated thread
- Forward normalized events to callback queue and bounded ring buffer
- Keep tap callback constant-time to avoid timeout disablement

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Node.js 22+ | Node-API addon model | Chosen runtime floor for this project. |
| node-gyp 12.2.0 | Python + Xcode CLT on macOS | Official docs explicitly list macOS prerequisites. |
| TypeScript 5.9.3 | commander 14.0.3, vitest 4.0.18 | Current ecosystem-compatible baseline as of 2026-02-21. |

## Sources

- Node-API docs: https://nodejs.org/api/n-api.html
- Node-API intro (source): https://github.com/nodejs/node/blob/HEAD/doc/api/n-api.md
- Node-gyp installation prerequisites: https://github.com/nodejs/node-gyp#installation
- CoreGraphics event APIs: https://developer.apple.com/documentation/coregraphics/cgevent
- Event tap API: https://developer.apple.com/documentation/coregraphics/cgeventtapcreate
- Accessibility trust API: https://developer.apple.com/documentation/applicationservices/1462085-axisprocesstrustedwithoptions
- Local SDK headers (verified):
  - `CGEvent.h` and `CGEventTypes.h` from macOS SDK 26.2
  - `AXUIElement.h` from HIServices
- npm registry version checks (2026-02-21): `typescript`, `commander`, `vitest`, `eslint`, `@typescript-eslint/*`, `pino`, `tsup`, `node-gyp`

---
*Stack research for: quartz-ts domain*
*Researched: 2026-02-21*
