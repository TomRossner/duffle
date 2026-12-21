/** The public link anyone with a Packstork account can use to join a trip. */
/** The read-only page for family at home. */
export function tripShareUrl(shareToken: string) {
  return `${(process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "")}/share/${shareToken}`;
}

export function tripJoinUrl(joinToken: string) {
  return `${(process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "")}/join/${joinToken}`;
}
