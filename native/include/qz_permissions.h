#ifndef QZ_PERMISSIONS_H
#define QZ_PERMISSIONS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define QZ_PERMISSION_RAW_MAX 512
#define QZ_PERMISSION_MESSAGE_MAX 256

typedef enum qz_permission_kind_t {
  QZ_PERMISSION_KIND_ACCESSIBILITY = 0,
  QZ_PERMISSION_KIND_EVENT_LISTEN = 1,
  QZ_PERMISSION_KIND_EVENT_POST = 2,
} qz_permission_kind_t;

typedef enum qz_permission_status_t {
  QZ_PERMISSION_STATUS_GRANTED = 0,
  QZ_PERMISSION_STATUS_DENIED = 1,
  QZ_PERMISSION_STATUS_NOT_DETERMINED = 2,
  QZ_PERMISSION_STATUS_RESTRICTED = 3,
  QZ_PERMISSION_STATUS_UNAVAILABLE = 4,
} qz_permission_status_t;

typedef enum qz_permission_error_code_t {
  QZ_PERMISSION_ERROR_NONE = 0,
  QZ_PERMISSION_ERROR_INVALID_ARGUMENT = 1,
  QZ_PERMISSION_ERROR_UNSUPPORTED_PLATFORM = 2,
  QZ_PERMISSION_ERROR_API_UNAVAILABLE = 3,
  QZ_PERMISSION_ERROR_BRIDGE_FAILURE = 4,
  QZ_PERMISSION_ERROR_INTERNAL_FAILURE = 5,
} qz_permission_error_code_t;

typedef struct qz_permission_error_t {
  qz_permission_error_code_t code;
  int32_t native_code;
  char message[QZ_PERMISSION_MESSAGE_MAX];
} qz_permission_error_t;

typedef struct qz_permission_options_t {
  bool request_if_not_determined;
  bool prompt_user;
  bool include_raw;
} qz_permission_options_t;

typedef struct qz_permission_result_t {
  qz_permission_kind_t kind;
  qz_permission_status_t status;
  bool request_attempted;
  bool prompt_attempted;
  qz_permission_error_t error;
  char raw[QZ_PERMISSION_RAW_MAX];
} qz_permission_result_t;

qz_permission_options_t qz_permission_default_options(void);

qz_permission_result_t qz_permission_preflight(
  qz_permission_kind_t kind,
  const qz_permission_options_t *options
);

qz_permission_result_t qz_permission_request(
  qz_permission_kind_t kind,
  const qz_permission_options_t *options
);

const char *qz_permission_kind_name(qz_permission_kind_t kind);
const char *qz_permission_status_name(qz_permission_status_t status);
const char *qz_permission_error_code_name(qz_permission_error_code_t code);

#ifdef __cplusplus
}
#endif

#endif
