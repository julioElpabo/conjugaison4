import { d as defineEventHandler, s as setResponseHeader, b as readAnalyticsCronCredentials, c as createError, aI as acceptsAnalyticsCronAuthorization, I as getHeader, aJ as runAnalyticsRollupBatch, u as useDatabase } from '../../../nitro/nitro.mjs';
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

const analytics_get = defineEventHandler(async (event) => {
  setResponseHeader(event, "Cache-Control", "no-store");
  let credentials;
  try {
    credentials = await readAnalyticsCronCredentials();
  } catch {
    throw createError({ statusCode: 503, statusMessage: "T\xE2che statistiques non configur\xE9e." });
  }
  if (!acceptsAnalyticsCronAuthorization(getHeader(event, "authorization"), credentials.token)) {
    throw createError({ statusCode: 401, statusMessage: "Authentification requise." });
  }
  try {
    return { ok: true, ...await runAnalyticsRollupBatch(useDatabase()) };
  } catch (error) {
    console.error("[analytics-cron] \xC9chec du lot de pr\xE9paration.", error);
    throw createError({ statusCode: 503, statusMessage: "Pr\xE9paration des statistiques interrompue. Le prochain passage reprendra le lot." });
  }
});

export { analytics_get as default };
//# sourceMappingURL=analytics.get.mjs.map
