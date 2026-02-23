export { createCli } from "./cli/index.js";
export {
  createPermissionsService,
  permissionReportHasFatalErrors,
} from "./permissions/service.js";
export type {
  PermissionAggregate,
  PermissionCheckOptions,
  PermissionDiagnoseOptions,
  PermissionDomain,
  PermissionDomainResult,
  PermissionOperation,
  PermissionReport,
  PermissionRequestOptions,
  PermissionStatus,
  PermissionsService,
} from "./permissions/types.js";
