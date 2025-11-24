import sql, { config as SqlConfig, ConnectionPool } from "mssql";

const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

// 使用 connection string 或 config object
const getDbConfig = (): SqlConfig => {
  const server = process.env.DB_SERVER || "192.168.0.43";
  const port = parseNumber(process.env.DB_PORT, 1433);
  const database = process.env.DB_DATABASE || "acc_test";
  const user = process.env.DB_USER || "sa";
  const password = process.env.DB_PASSWORD || "sa";

  // 如果提供了完整的 connection string，優先使用
  if (process.env.DB_CONNECTION_STRING) {
    return process.env.DB_CONNECTION_STRING;
  }

  // 否則使用 config object
  return {
    server,
    port,
    database,
    user,
    password,
    pool: {
      max: parseNumber(process.env.DB_POOL_MAX, 10),
      min: parseNumber(process.env.DB_POOL_MIN, 0),
      idleTimeoutMillis: parseNumber(process.env.DB_IDLE_TIMEOUT, 30000),
    },
    options: {
      encrypt: false, // 本機 MSSQL 通常不需要加密
      trustServerCertificate: true, // 信任伺服器憑證
      enableArithAbort: true,
      connectionTimeout: parseNumber(process.env.DB_CONNECTION_TIMEOUT, 30000),
      requestTimeout: parseNumber(process.env.DB_REQUEST_TIMEOUT, 30000),
    },
  };
};

const dbConfig = getDbConfig();

let pool: ConnectionPool | null = null;

export const getConnectionPool = async (): Promise<ConnectionPool> => {
  if (pool) {
    return pool;
  }

  try {
    if (typeof dbConfig === "string") {
      console.log("[MSSQL] Connecting using connection string");
    } else {
      console.log("[MSSQL] Connecting to:", {
        server: dbConfig.server,
        port: dbConfig.port,
        database: dbConfig.database,
        user: dbConfig.user,
      });
    }

    pool = await sql.connect(dbConfig);
    console.log("[MSSQL] Connection pool created successfully");

    pool.on("error", (err) => {
      console.error("[MSSQL] Connection pool error:", err);
      pool = null;
    });

    return pool;
  } catch (error) {
    console.error("[MSSQL] Connection failed:", error);
    pool = null;
    throw error;
  }
};

export const closeConnectionPool = async (): Promise<void> => {
  if (pool) {
    await pool.close();
    pool = null;
  }
};

