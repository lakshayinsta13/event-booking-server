const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",       // your PG username
  host: "localhost",      // your host
  database: "Aavi_Decor_&_Caterers",   // your database name
  password: "Jeet",           // your password
  port: 5432
});

module.exports = pool;
