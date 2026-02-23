#include "qz_permissions.h"

#include <stdbool.h>
#include <stdio.h>
#include <string.h>

static void print_result(const qz_permission_result_t *result) {
  if (result == NULL) {
    return;
  }

  printf(
    "permission=%s status=%s request_attempted=%s prompt_attempted=%s error=%s native_code=%d\n",
    qz_permission_kind_name(result->kind),
    qz_permission_status_name(result->status),
    result->request_attempted ? "true" : "false",
    result->prompt_attempted ? "true" : "false",
    qz_permission_error_code_name(result->error.code),
    result->error.native_code
  );

  if (result->error.message[0] != '\0') {
    printf("  error_message=%s\n", result->error.message);
  }

  if (result->raw[0] != '\0') {
    printf("  raw=%s\n", result->raw);
  }
}

static void run_for_kind(
  qz_permission_kind_t kind,
  bool use_request,
  const qz_permission_options_t *options
) {
  qz_permission_result_t result = use_request
    ? qz_permission_request(kind, options)
    : qz_permission_preflight(kind, options);
  print_result(&result);
}

int main(int argc, char **argv) {
  bool use_request = false;
  bool prompt_user = false;

  for (int i = 1; i < argc; i += 1) {
    if (strcmp(argv[i], "--request") == 0) {
      use_request = true;
      prompt_user = true;
      continue;
    }

    if (strcmp(argv[i], "--prompt") == 0) {
      prompt_user = true;
      continue;
    }
  }

  qz_permission_options_t options = qz_permission_default_options();
  options.prompt_user = prompt_user;
  options.request_if_not_determined = use_request;
  options.include_raw = true;

  puts("qz_permissions_probe");
  puts("---------------------");
  run_for_kind(QZ_PERMISSION_KIND_ACCESSIBILITY, use_request, &options);
  run_for_kind(QZ_PERMISSION_KIND_EVENT_LISTEN, use_request, &options);
  run_for_kind(QZ_PERMISSION_KIND_EVENT_POST, use_request, &options);

  return 0;
}
