#ifndef QZ_PERMISSIONS_INTERNAL_H
#define QZ_PERMISSIONS_INTERNAL_H

#include <stdbool.h>
#include <stdint.h>

#include "qz_permissions.h"

typedef struct qz_bridge_result_t {
  bool supported;
  bool available;
  bool granted;
  bool restricted;
  bool request_attempted;
  bool prompt_attempted;
  int32_t native_code;
  char raw[QZ_PERMISSION_RAW_MAX];
} qz_bridge_result_t;

qz_bridge_result_t qz_bridge_accessibility_preflight(bool prompt_user);
qz_bridge_result_t qz_bridge_accessibility_request(bool prompt_user);
qz_bridge_result_t qz_bridge_event_listen_preflight(void);
qz_bridge_result_t qz_bridge_event_listen_request(void);
qz_bridge_result_t qz_bridge_event_post_preflight(void);
qz_bridge_result_t qz_bridge_event_post_request(void);

#endif
