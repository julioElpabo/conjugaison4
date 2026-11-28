import mysql from 'mysql2/promise'
import { importYouthVerbBatch } from '../server/services/youth-verb-batch-20261120.ts'

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || process.env.NUXT_DB_HOST,
  port: Number(process.env.DB_PORT || process.env.NUXT_DB_PORT || 3306),
  database: process.env.DB_NAME || process.env.NUXT_DB_NAME,
  user: process.env.DB_USER || process.env.NUXT_DB_USER,
  password: process.env.DB_PASSWORD || process.env.NUXT_DB_PASSWORD,
})
try {
  const result = await importYouthVerbBatch(connection, { apply: process.argv.includes('--apply') })
  const { tenses, ...verbs } = result.verbs
  console.log(JSON.stringify({ ...result, verbs }, null, 2))
} finally {
  await connection.end()
}
