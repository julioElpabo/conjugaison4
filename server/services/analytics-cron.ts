import { randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdir, writeFile, readFile, chmod, link, unlink } from 'node:fs/promises'
import { join } from 'node:path'

export interface AnalyticsCronCredentials { url: string, token: string }
export function analyticsCronFile(root = process.cwd()) { return join(root, '.private', 'analytics-cron.json') }

export async function readAnalyticsCronCredentials(root = process.cwd()): Promise<AnalyticsCronCredentials> {
  const value = JSON.parse(await readFile(analyticsCronFile(root), 'utf8'))
  if (typeof value.token !== 'string' || !/^[a-f0-9]{64}$/.test(value.token)
    || typeof value.url !== 'string' || new URL(value.url).pathname !== '/api/tasks/analytics') {
    throw new Error('Configuration de la tâche statistiques invalide.')
  }
  return value
}

export async function ensureAnalyticsCronCredentials(siteUrl: string, root = process.cwd()) {
  const url = new URL('/api/tasks/analytics', siteUrl)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Adresse du site invalide.')
  const filename = analyticsCronFile(root)
  await mkdir(join(root, '.private'), { recursive: true, mode: 0o700 })
  // Publier uniquement un fichier complet, sans remplacer celui d'un autre worker.
  const temporary = filename + '.' + randomBytes(8).toString('hex') + '.tmp'
  try {
    await writeFile(temporary, JSON.stringify({ url: url.href, token: randomBytes(32).toString('hex') }) + '\n', { flag: 'wx', mode: 0o600 })
    try { await link(temporary, filename) }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error }
  } finally { await unlink(temporary).catch(() => {}) }
  await chmod(filename, 0o600)
  const credentials = await readAnalyticsCronCredentials(root)
  if (credentials.url !== url.href) throw new Error('Adresse de la tâche différente : vérifier .private/analytics-cron.json sur le serveur.')
}

export function acceptsAnalyticsCronAuthorization(header: string | undefined, token: string): boolean {
  if (!header?.startsWith('Bearer ')) return false
  const supplied = Buffer.from(header.slice(7))
  const expected = Buffer.from(token)
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
}
