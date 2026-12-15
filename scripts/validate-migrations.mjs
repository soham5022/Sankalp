import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const migrationsDir = resolve(process.cwd(), 'supabase/migrations')

if (!existsSync(migrationsDir)) {
  console.log('No supabase/migrations directory found yet. Skipping migration validation.')
  process.exit(0)
}

const sqlFiles = readdirSync(migrationsDir)
  .filter((name) => name.endsWith('.sql'))
  .sort()

if (sqlFiles.length === 0) {
  console.log('No SQL migrations present in supabase/migrations. Validation passed.')
  process.exit(0)
}

const errors = []
const tableRegex = /create\s+table\s+(?:if\s+not\s+exists\s+)?([a-zA-Z0-9_."]+)/gi

for (const file of sqlFiles) {
  const fullPath = join(migrationsDir, file)
  const content = readFileSync(fullPath, 'utf8')

  if (/service_role/i.test(content) && /grant\s+.*service_role/i.test(content) === false) {
    // Allow explicit RLS/permission statements; disallow hardcoded tokens.
  }

  if (/eyJ[a-zA-Z0-9_-]{20,}\./.test(content)) {
    errors.push(`${file}: contains what looks like a hardcoded JWT token.`)
  }

  let match
  while ((match = tableRegex.exec(content)) !== null) {
    const rawTable = match[1].replace(/"/g, '')
    const shortTable = rawTable.includes('.') ? rawTable.split('.').pop() : rawTable
    const rlsPattern = new RegExp(
      `alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:public\\.)?"?${shortTable}"?\\s+enable\\s+row\\s+level\\s+security`,
      'i',
    )
    if (!rlsPattern.test(content)) {
      errors.push(
        `${file}: table "${rawTable}" is missing an explicit ENABLE ROW LEVEL SECURITY statement in the same migration.`,
      )
    }
  }
}

if (errors.length > 0) {
  console.error('Migration validation failed:')
  for (const err of errors) {
    console.error(` - ${err}`)
  }
  process.exit(1)
}

console.log(`Validated ${sqlFiles.length} SQL migration file(s) successfully.`)
