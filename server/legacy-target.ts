import type { Client } from "./core";

// Legacy HTML embeds absolute canonical and media URLs at render time.
// A valid source hash alone cannot make a rehearsal snapshot deployable.
export async function mismatchedSnapshots(client: Client, origin?: string) {
  const result = await client.query(
    `select count(*)::int as total from legacy_snapshots s
       join legacy l using(path) join paths p using(path)
      where l.state='verified' and p.kind='legacy' and (
        ($1::text is not null and strpos(s.head,
          '<link rel="canonical" href="' || $1 || s.path || '"') = 0)
        or (s.head || s.body) ~* '(href|src|srcset|poster|content)="https?://(localhost|127[.]0[.]0[.]1|[[]::1[]])[:/"]'
      )`,
    [origin ?? null],
  );
  return result.rows[0].total as number;
}
