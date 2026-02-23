#include "qz_permissions_internal.h"

#include <stdio.h>
#include <string.h>

#include <ApplicationServices/ApplicationServices.h>
#include <CoreGraphics/CGEvent.h>
#include <CoreFoundation/CoreFoundation.h>
#include <TargetConditionals.h>

static qz_bridge_result_t qz_bridge_make_default(void) {
  qz_bridge_result_t result;
  memset(&result, 0, sizeof(result));
  result.supported = true;
  result.available = true;
  result.granted = false;
  result.restricted = false;
  result.request_attempted = false;
  result.prompt_attempted = false;
  result.native_code = 0;
  result.raw[0] = '\0';
  return result;
}

static void qz_bridge_set_raw(qz_bridge_result_t *result, const char *message) {
  if (result == NULL) {
    return;
  }

  if (message == NULL) {
    result->raw[0] = '\0';
    return;
  }

  (void)snprintf(result->raw, sizeof(result->raw), "%s", message);
}

qz_bridge_result_t qz_bridge_accessibility_preflight(bool prompt_user) {
  qz_bridge_result_t result = qz_bridge_make_default();

#if TARGET_OS_OSX
  if (@available(macOS 10.9, *)) {
    CFDictionaryRef options = NULL;
    if (prompt_user) {
      const void *keys[] = { kAXTrustedCheckOptionPrompt };
      const void *values[] = { kCFBooleanTrue };
      options = CFDictionaryCreate(
        kCFAllocatorDefault,
        keys,
        values,
        1,
        &kCFTypeDictionaryKeyCallBacks,
        &kCFTypeDictionaryValueCallBacks
      );
    }

    const Boolean trusted = AXIsProcessTrustedWithOptions(options);
    if (options != NULL) {
      CFRelease(options);
    }

    result.granted = trusted;
    result.prompt_attempted = prompt_user;
    result.request_attempted = prompt_user;

    (void)snprintf(
      result.raw,
      sizeof(result.raw),
      "AXIsProcessTrustedWithOptions(prompt=%s)=%s",
      prompt_user ? "true" : "false",
      trusted ? "true" : "false"
    );
    return result;
  }

  result.available = false;
  qz_bridge_set_raw(&result, "AXIsProcessTrustedWithOptions unavailable before macOS 10.9");
  return result;
#else
  result.supported = false;
  result.available = false;
  qz_bridge_set_raw(&result, "Accessibility permissions are only supported on macOS");
  return result;
#endif
}

qz_bridge_result_t qz_bridge_accessibility_request(bool prompt_user) {
  (void)prompt_user;
  return qz_bridge_accessibility_preflight(true);
}

qz_bridge_result_t qz_bridge_event_listen_preflight(void) {
  qz_bridge_result_t result = qz_bridge_make_default();

#if TARGET_OS_OSX
  if (@available(macOS 10.15, *)) {
    const bool granted = CGPreflightListenEventAccess();
    result.granted = granted;
    (void)snprintf(result.raw, sizeof(result.raw), "CGPreflightListenEventAccess()=%s", granted ? "true" : "false");
    return result;
  }

  result.available = false;
  qz_bridge_set_raw(&result, "CGPreflightListenEventAccess unavailable before macOS 10.15");
  return result;
#else
  result.supported = false;
  result.available = false;
  qz_bridge_set_raw(&result, "Event listen permissions are only supported on macOS");
  return result;
#endif
}

qz_bridge_result_t qz_bridge_event_listen_request(void) {
  qz_bridge_result_t result = qz_bridge_make_default();

#if TARGET_OS_OSX
  if (@available(macOS 10.15, *)) {
    const bool granted = CGRequestListenEventAccess();
    result.granted = granted;
    result.request_attempted = true;
    result.prompt_attempted = true;
    (void)snprintf(result.raw, sizeof(result.raw), "CGRequestListenEventAccess()=%s", granted ? "true" : "false");
    return result;
  }

  result.available = false;
  qz_bridge_set_raw(&result, "CGRequestListenEventAccess unavailable before macOS 10.15");
  return result;
#else
  result.supported = false;
  result.available = false;
  qz_bridge_set_raw(&result, "Event listen permissions are only supported on macOS");
  return result;
#endif
}

qz_bridge_result_t qz_bridge_event_post_preflight(void) {
  qz_bridge_result_t result = qz_bridge_make_default();

#if TARGET_OS_OSX
  if (@available(macOS 10.15, *)) {
    const bool granted = CGPreflightPostEventAccess();
    result.granted = granted;
    (void)snprintf(result.raw, sizeof(result.raw), "CGPreflightPostEventAccess()=%s", granted ? "true" : "false");
    return result;
  }

  result.available = false;
  qz_bridge_set_raw(&result, "CGPreflightPostEventAccess unavailable before macOS 10.15");
  return result;
#else
  result.supported = false;
  result.available = false;
  qz_bridge_set_raw(&result, "Event post permissions are only supported on macOS");
  return result;
#endif
}

qz_bridge_result_t qz_bridge_event_post_request(void) {
  qz_bridge_result_t result = qz_bridge_make_default();

#if TARGET_OS_OSX
  if (@available(macOS 10.15, *)) {
    const bool granted = CGRequestPostEventAccess();
    result.granted = granted;
    result.request_attempted = true;
    result.prompt_attempted = true;
    (void)snprintf(result.raw, sizeof(result.raw), "CGRequestPostEventAccess()=%s", granted ? "true" : "false");
    return result;
  }

  result.available = false;
  qz_bridge_set_raw(&result, "CGRequestPostEventAccess unavailable before macOS 10.15");
  return result;
#else
  result.supported = false;
  result.available = false;
  qz_bridge_set_raw(&result, "Event post permissions are only supported on macOS");
  return result;
#endif
}
