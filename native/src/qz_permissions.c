#include "qz_permissions_internal.h"

#include <stdio.h>
#include <string.h>

static qz_permission_result_t qz_make_result(qz_permission_kind_t kind) {
  qz_permission_result_t result;
  memset(&result, 0, sizeof(result));
  result.kind = kind;
  result.status = QZ_PERMISSION_STATUS_UNAVAILABLE;
  result.error.code = QZ_PERMISSION_ERROR_NONE;
  return result;
}

static void qz_copy_message(char *target, size_t target_size, const char *message) {
  if (target == NULL || target_size == 0) {
    return;
  }

  if (message == NULL) {
    target[0] = '\0';
    return;
  }

  (void)snprintf(target, target_size, "%s", message);
}

static void qz_set_error(
  qz_permission_result_t *result,
  qz_permission_error_code_t code,
  int32_t native_code,
  const char *message
) {
  if (result == NULL) {
    return;
  }

  result->error.code = code;
  result->error.native_code = native_code;
  qz_copy_message(result->error.message, sizeof(result->error.message), message);
}

static qz_permission_options_t qz_normalize_options(const qz_permission_options_t *options) {
  if (options == NULL) {
    return qz_permission_default_options();
  }

  return *options;
}

static void qz_copy_bridge_raw(
  qz_permission_result_t *result,
  const qz_bridge_result_t *bridge,
  const qz_permission_options_t *options
) {
  if (result == NULL || bridge == NULL || options == NULL) {
    return;
  }

  if (!options->include_raw) {
    result->raw[0] = '\0';
    return;
  }

  qz_copy_message(result->raw, sizeof(result->raw), bridge->raw);
}

static qz_permission_status_t qz_status_from_bridge(const qz_bridge_result_t *bridge) {
  if (bridge == NULL) {
    return QZ_PERMISSION_STATUS_UNAVAILABLE;
  }

  if (!bridge->supported || !bridge->available) {
    return QZ_PERMISSION_STATUS_UNAVAILABLE;
  }

  if (bridge->restricted) {
    return QZ_PERMISSION_STATUS_RESTRICTED;
  }

  if (bridge->granted) {
    return QZ_PERMISSION_STATUS_GRANTED;
  }

  if (bridge->request_attempted) {
    return QZ_PERMISSION_STATUS_DENIED;
  }

  return QZ_PERMISSION_STATUS_NOT_DETERMINED;
}

static void qz_apply_bridge_to_result(
  qz_permission_result_t *result,
  const qz_bridge_result_t *bridge,
  const qz_permission_options_t *options
) {
  if (result == NULL || bridge == NULL || options == NULL) {
    return;
  }

  result->status = qz_status_from_bridge(bridge);
  result->request_attempted = bridge->request_attempted;
  result->prompt_attempted = bridge->prompt_attempted;
  qz_copy_bridge_raw(result, bridge, options);

  if (!bridge->supported) {
    qz_set_error(result, QZ_PERMISSION_ERROR_UNSUPPORTED_PLATFORM, bridge->native_code, "Unsupported platform");
    return;
  }

  if (!bridge->available) {
    qz_set_error(result, QZ_PERMISSION_ERROR_API_UNAVAILABLE, bridge->native_code, "Permission API unavailable");
    return;
  }

  if (bridge->native_code != 0) {
    qz_set_error(result, QZ_PERMISSION_ERROR_BRIDGE_FAILURE, bridge->native_code, "Native bridge failure");
    return;
  }

  qz_set_error(result, QZ_PERMISSION_ERROR_NONE, 0, "");
}

static qz_bridge_result_t qz_run_preflight(
  qz_permission_kind_t kind,
  const qz_permission_options_t *options,
  bool *valid_kind
) {
  qz_bridge_result_t bridge;
  memset(&bridge, 0, sizeof(bridge));

  if (valid_kind != NULL) {
    *valid_kind = true;
  }

  switch (kind) {
    case QZ_PERMISSION_KIND_ACCESSIBILITY:
      return qz_bridge_accessibility_preflight(options->prompt_user);
    case QZ_PERMISSION_KIND_EVENT_LISTEN:
      return qz_bridge_event_listen_preflight();
    case QZ_PERMISSION_KIND_EVENT_POST:
      return qz_bridge_event_post_preflight();
    default:
      if (valid_kind != NULL) {
        *valid_kind = false;
      }
      bridge.supported = true;
      bridge.available = false;
      qz_copy_message(bridge.raw, sizeof(bridge.raw), "Invalid permission kind");
      return bridge;
  }
}

static qz_bridge_result_t qz_run_request(
  qz_permission_kind_t kind,
  const qz_permission_options_t *options,
  bool *valid_kind
) {
  qz_bridge_result_t bridge;
  memset(&bridge, 0, sizeof(bridge));

  if (valid_kind != NULL) {
    *valid_kind = true;
  }

  switch (kind) {
    case QZ_PERMISSION_KIND_ACCESSIBILITY:
      return qz_bridge_accessibility_request(options->prompt_user);
    case QZ_PERMISSION_KIND_EVENT_LISTEN:
      return qz_bridge_event_listen_request();
    case QZ_PERMISSION_KIND_EVENT_POST:
      return qz_bridge_event_post_request();
    default:
      if (valid_kind != NULL) {
        *valid_kind = false;
      }
      bridge.supported = true;
      bridge.available = false;
      qz_copy_message(bridge.raw, sizeof(bridge.raw), "Invalid permission kind");
      return bridge;
  }
}

qz_permission_options_t qz_permission_default_options(void) {
  qz_permission_options_t options;
  options.request_if_not_determined = false;
  options.prompt_user = false;
  options.include_raw = true;
  return options;
}

qz_permission_result_t qz_permission_preflight(
  qz_permission_kind_t kind,
  const qz_permission_options_t *options
) {
  qz_permission_options_t effective_options = qz_normalize_options(options);
  qz_permission_result_t result = qz_make_result(kind);

  bool valid_kind = false;
  qz_bridge_result_t bridge = qz_run_preflight(kind, &effective_options, &valid_kind);
  if (!valid_kind) {
    qz_set_error(&result, QZ_PERMISSION_ERROR_INVALID_ARGUMENT, -1, "Invalid permission kind");
    qz_copy_message(result.raw, sizeof(result.raw), bridge.raw);
    return result;
  }

  qz_apply_bridge_to_result(&result, &bridge, &effective_options);

  if (
    effective_options.request_if_not_determined &&
    result.status == QZ_PERMISSION_STATUS_NOT_DETERMINED
  ) {
    bridge = qz_run_request(kind, &effective_options, &valid_kind);
    if (!valid_kind) {
      qz_set_error(&result, QZ_PERMISSION_ERROR_INVALID_ARGUMENT, -1, "Invalid permission kind");
      qz_copy_message(result.raw, sizeof(result.raw), bridge.raw);
      return result;
    }

    qz_apply_bridge_to_result(&result, &bridge, &effective_options);
  }

  return result;
}

qz_permission_result_t qz_permission_request(
  qz_permission_kind_t kind,
  const qz_permission_options_t *options
) {
  qz_permission_options_t effective_options = qz_normalize_options(options);
  qz_permission_result_t result = qz_make_result(kind);

  bool valid_kind = false;
  qz_bridge_result_t bridge = qz_run_request(kind, &effective_options, &valid_kind);
  if (!valid_kind) {
    qz_set_error(&result, QZ_PERMISSION_ERROR_INVALID_ARGUMENT, -1, "Invalid permission kind");
    qz_copy_message(result.raw, sizeof(result.raw), bridge.raw);
    return result;
  }

  qz_apply_bridge_to_result(&result, &bridge, &effective_options);
  return result;
}

const char *qz_permission_kind_name(qz_permission_kind_t kind) {
  switch (kind) {
    case QZ_PERMISSION_KIND_ACCESSIBILITY:
      return "accessibility";
    case QZ_PERMISSION_KIND_EVENT_LISTEN:
      return "event-listen";
    case QZ_PERMISSION_KIND_EVENT_POST:
      return "event-post";
    default:
      return "unknown";
  }
}

const char *qz_permission_status_name(qz_permission_status_t status) {
  switch (status) {
    case QZ_PERMISSION_STATUS_GRANTED:
      return "granted";
    case QZ_PERMISSION_STATUS_DENIED:
      return "denied";
    case QZ_PERMISSION_STATUS_NOT_DETERMINED:
      return "not_determined";
    case QZ_PERMISSION_STATUS_RESTRICTED:
      return "restricted";
    case QZ_PERMISSION_STATUS_UNAVAILABLE:
      return "unavailable";
    default:
      return "unknown";
  }
}

const char *qz_permission_error_code_name(qz_permission_error_code_t code) {
  switch (code) {
    case QZ_PERMISSION_ERROR_NONE:
      return "none";
    case QZ_PERMISSION_ERROR_INVALID_ARGUMENT:
      return "invalid_argument";
    case QZ_PERMISSION_ERROR_UNSUPPORTED_PLATFORM:
      return "unsupported_platform";
    case QZ_PERMISSION_ERROR_API_UNAVAILABLE:
      return "api_unavailable";
    case QZ_PERMISSION_ERROR_BRIDGE_FAILURE:
      return "bridge_failure";
    case QZ_PERMISSION_ERROR_INTERNAL_FAILURE:
      return "internal_failure";
    default:
      return "unknown";
  }
}
