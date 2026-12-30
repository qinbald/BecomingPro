type LocalAddress = { host: string; origin: string; port: string };

export function allowsLocalRequest(
  headers: Pick<Headers, "get">,
  method: string,
  local: LocalAddress,
) {
  if (headers.get("host") !== local.host || headers.get("forwarded") !== null) return false;

  // Next can supply x-forwarded-* itself. Any supplied values must agree with loopback.
  const forwardedHost = headers.get("x-forwarded-host");
  const forwardedProto = headers.get("x-forwarded-proto");
  const forwardedPort = headers.get("x-forwarded-port");
  if ((forwardedHost !== null && forwardedHost !== local.host)
    || (forwardedProto !== null && forwardedProto !== "http")
    || (forwardedPort !== null && forwardedPort !== local.port)) return false;

  const origin = headers.get("origin");
  if (origin !== null) return origin === local.origin;
  return method === "GET" || method === "HEAD";
}
