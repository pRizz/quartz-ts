# Pitfalls Research

**Domain:** macOS global input synthesis and event tap tooling
**Researched:** 2026-02-21
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Assuming permissions are granted when APIs compile

**What goes wrong:**
Input posting or event listening silently fails at runtime even though build succeeded.

**Why it happens:**
macOS TCC permissions are runtime policy gates, not compile-time checks.

**How to avoid:**
Gate all relevant operations with explicit preflight APIs and return typed permission errors with remediation.

**Warning signs:**
- Events are created but no visible effect
- Tap creation returns NULL for masks that include keyboard events
- Users report "works for some commands only"

**Phase to address:**
Phase 1 (permission model and error taxonomy)

---

### Pitfall 2: Event tap callback does heavy work and gets disabled

**What goes wrong:**
Tap receives `kCGEventTapDisabledByTimeout` or degrades under load.

**Why it happens:**
Callback executes on run loop thread; expensive work blocks timely processing.

**How to avoid:**
Keep callback constant-time: normalize, enqueue, return. Move business logic to worker queue.

**Warning signs:**
- Spikes in callback latency
- Missed event bursts
- Frequent tap disable notifications

**Phase to address:**
Phase 4 (tap engine and buffering)

---

### Pitfall 3: Invalid lifecycle transitions cause undefined behavior

**What goes wrong:**
Start/stop/destroy called in wrong order leads to leaks, crashes, or orphaned run loops.

**Why it happens:**
State is implicit and not enforced in API contracts.

**How to avoid:**
Model strict handle states in C and TS; reject invalid transitions with explicit `INVALID_STATE_TRANSITION` errors.

**Warning signs:**
- Double-stop succeeds unpredictably
- Destroy while running hangs
- Tests pass only in one execution order

**Phase to address:**
Phase 2 (opaque handles + state machine)

---

### Pitfall 4: Unicode typing behaves inconsistently across apps/layouts

**What goes wrong:**
Typed text differs from expected output for non-US layouts or apps that ignore Unicode fields.

**Why it happens:**
Some frameworks prioritize keycode translation over event Unicode payload.

**How to avoid:**
Provide both keycode/modifier path and Unicode path with documented caveats, layout-aware tests, and fallback strategy.

**Warning signs:**
- Integration tests fail by layout
- Special characters mismatch expected output
- App-specific discrepancies

**Phase to address:**
Phase 3 (keyboard implementation and tests)

---

### Pitfall 5: Coordinate assumptions break multi-display behavior

**What goes wrong:**
Mouse movement/clicks land on wrong display or mirrored offsets.

**Why it happens:**
Global coordinates, display origins, and flipped/unflipped assumptions are mixed.

**How to avoid:**
Normalize around global display coordinates; provide display-aware helpers and deterministic conversion tests.

**Warning signs:**
- Works on single display, fails on external monitor
- Drag paths drift across displays
- Click targets off by constant offsets

**Phase to address:**
Phase 3 (mouse implementation)

---

### Pitfall 6: Source-build install failures produce opaque support burden

**What goes wrong:**
Users cannot install due missing CLT/python/sdk and receive non-actionable errors.

**Why it happens:**
Raw node-gyp output is noisy and does not map failure to concrete next steps.

**How to avoid:**
Implement `doctor` command and postinstall checks with concise diagnostics and exact remediation commands.

**Warning signs:**
- Frequent install issue reports with pasted compiler logs
- Repeated "works on my machine" support cycles
- Users abandon before first successful run

**Phase to address:**
Phase 1 (doctor and prerequisite diagnostics)

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip explicit state machine | Faster prototype | High defect rate in lifecycle and teardown | Never for public API |
| Use unbounded event queues | Simple implementation | Memory growth and unstable latency | Never in production |
| Log plain strings only | Quick logging setup | Poor machine parsing and weak diagnostics | Early throwaway prototypes only |
| Hardcode permission messages | Easy copy text | Stale guidance across macOS changes | Acceptable only if centralized and tested |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| CoreGraphics taps | Blocking callback thread | Normalize + enqueue only in callback |
| Accessibility trust checks | Prompt without preflight context | Preflight first, then request with explicit user intent |
| Node-API boundary | Throw generic JS errors | Map C status codes to typed TS error classes |
| CLI streaming | Mixing logs and JSON stream output | Keep stderr for logs, stdout for JSON events |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Heavy tap callback processing | Tap disable timeout, lag | O(1) callback path + worker queue | Moderate to high input rates |
| Per-event heap allocations | CPU spikes and GC pressure in JS | Reuse buffers, batch drain, preallocate structs | Continuous stream workloads |
| Excessive cross-boundary calls | High overhead and jitter | Batch drain APIs instead of event-by-event bridging | Long-running monitoring sessions |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Auto-enabling intrusive behavior | User trust and policy issues | Explicit opt-in flags and visible warnings |
| Suppressing events by default | Unexpected system-wide input interference | Monitor-only defaults; suppress/filter opt-in only |
| Under-documenting privacy impact | Misuse and compliance concerns | Security/privacy section in README and command help |
| Ignoring permission-denied telemetry | Hard-to-debug production issues | Structured permission errors + diagnostic metadata |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Build failures with raw stack traces only | Users cannot self-remediate | Targeted "missing X, run Y" outputs |
| Ambiguous permission errors | Users unsure where to click in settings | Include exact System Settings path and next actions |
| Hidden lifecycle behavior | Confusing runtime failures | Explicit start/stop/destroy semantics in docs and types |
| Inconsistent CLI output shape | Scripts break across commands | Shared output schema with stable JSON contracts |

## "Looks Done But Isn't" Checklist

- [ ] **Permissions:** preflight works, but request and diagnostics path also verified
- [ ] **Tap engine:** callback mode passes tests, but buffered drain ordering/overflow also verified
- [ ] **Keyboard:** basic key events work, but unicode typing tested on real apps/layouts
- [ ] **Mouse:** single display works, but multi-display coordinate correctness verified
- [ ] **CLI:** command works manually, but JSON output remains stable for scripts
- [ ] **Install flow:** build succeeds locally, but missing-tool scenarios produce actionable fixes

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Permission model gaps | MEDIUM | Add explicit preflight/request APIs, retrofit error taxonomy, update docs |
| Tap timeout failures | MEDIUM | Move work off callback thread, add metrics and re-enable policy |
| Lifecycle bugs | HIGH | Introduce explicit state enum, transition guards, and regression tests |
| Install diagnostics gaps | MEDIUM | Build doctor command matrix and map node-gyp failures to guidance |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Permission assumptions | Phase 1 | Permission-denied integration tests + clear CLI diagnostics |
| Install/build opacity | Phase 1 | Doctor command test matrix for missing prerequisites |
| Invalid lifecycle transitions | Phase 2 | State transition unit tests in C + TS invariant tests |
| Mouse/keyboard behavior drift | Phase 3 | Integration tests on actual macOS session |
| Tap timeout disablement | Phase 4 | High-rate stream tests and callback latency metrics |
| CLI contract instability | Phase 5 | Snapshot tests for human and JSON outputs |

## Sources

- CoreGraphics tap/event headers and comments (`CGEvent.h`, `CGEventTypes.h`, macOS SDK 26.2)
- Accessibility trust header comments (`AXUIElement.h`, macOS SDK 26.2)
- Node-gyp install prerequisites: https://github.com/nodejs/node-gyp#installation
- Node-API docs: https://nodejs.org/api/n-api.html
- Apple API docs:
  - https://developer.apple.com/documentation/coregraphics/cgevent
  - https://developer.apple.com/documentation/coregraphics/cgeventtapcreate
  - https://developer.apple.com/documentation/applicationservices/1462085-axisprocesstrustedwithoptions

---
*Pitfalls research for: quartz-ts*
*Researched: 2026-02-21*
