import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'

// Recria o banco de testes a partir das migrations antes de cada execução
export default function setup() {
  rmSync('prisma/test.db', { force: true })
  rmSync('prisma/test.db-journal', { force: true })
  rmSync('test-uploads', { recursive: true, force: true })
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  })
}
