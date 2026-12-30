export function check(
  ok: unknown,
  message = "Invalid request",
  statusCode = 400,
): asserts ok {
  if (!ok) throw Object.assign(Error(message), { statusCode, safe: true });
}
