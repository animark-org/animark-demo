export interface SqlClient {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

/** Thin wrapper around the primary Postgres connection pool (stubbed). */
export class PostgresClient implements SqlClient {
  constructor(private readonly url: string) {}

  async query<T>(_sql: string, _params: unknown[] = []): Promise<T[]> {
    void this.url;
    return [];
  }
}
