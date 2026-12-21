/** A page of this site to go to after signing in, or the trips list when the address isn't one. */
export function safePath(path: unknown) {
  return typeof path === "string" && /^\/(?![/\\])/.test(path) ? path : "/trips";
}
