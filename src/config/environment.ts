export const BASE_URL =
  process.env.W3ERA_API_BASE_URL || "https://www.w3era.com/api/";

export const ENV_CONFIG = {
  apiBaseUrl: BASE_URL,
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.w3era.com",
  dataConcurrency: Number(process.env.W3ERA_DATA_CONCURRENCY || "6"),
  allowStaleCache: process.env.W3ERA_ALLOW_STALE_CACHE === "true",
} as const;
