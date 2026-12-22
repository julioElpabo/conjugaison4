import { d as defineEventHandler, s as setResponseHeader, a as getQuery, b as readAnalyticsCronCredentials, e as analyticsPreparationStatus, u as useDatabase } from '../../../nitro/nitro.mjs';
import { r as requireAdministrator } from '../../../_/session.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'web-push';
import 'mysql2/promise';
import 'node:fs/promises';
import 'node:url';

const analyticsPreparation_get = defineEventHandler(async (event) => {
  requireAdministrator(event);
  setResponseHeader(event, "Cache-Control", "no-store");
  const query = getQuery(event);
  let launcherReady = false;
  try {
    await readAnalyticsCronCredentials();
    launcherReady = true;
  } catch {
  }
  return { ...await analyticsPreparationStatus(useDatabase(), String(query.start || ""), String(query.end || "")), launcherReady };
});

export { analyticsPreparation_get as default };
//# sourceMappingURL=analytics-preparation.get.mjs.map
