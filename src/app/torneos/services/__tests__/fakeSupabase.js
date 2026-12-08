/**
 * In-memory stand-in for the Supabase client: upsert by `id`, and reads that
 * return rows in reverse insertion order, as a database with no ORDER BY may.
 */
export function createFakeSupabase({ user = { id: "u1" }, tables = {} } = {}) {
  const store = new Map(Object.entries(tables).map(([name, rows]) => [name, [...rows]]));
  const rowsOf = (table) => store.get(table) ?? [];

  const supabase = {
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    from: (table) => {
      const filters = [];
      const query = {
        select: () => query,
        eq: (column, value) => {
          filters.push([column, value]);
          return query;
        },
        upsert: async (rows) => {
          const stored = rowsOf(table);
          for (const row of rows) {
            const at = stored.findIndex((current) => current.id === row.id);
            if (at >= 0) stored[at] = { ...stored[at], ...row };
            else stored.push({ ...row });
          }
          store.set(table, stored);
          return { error: null };
        },
        then: (resolve, reject) => Promise.resolve({
          data: rowsOf(table).filter((row) => filters.every(([column, value]) => row[column] === value)).reverse(),
          error: null,
        }).then(resolve, reject),
      };
      return query;
    },
  };

  return { supabase, rowsOf, store };
}
