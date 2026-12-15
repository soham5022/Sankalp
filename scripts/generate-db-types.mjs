import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const useLocal = process.argv.includes('--local')
const targetFlag = useLocal ? '--local' : '--remote'
const outFile = resolve(process.cwd(), 'src/types/database.types.ts')

const command = `npx supabase gen types typescript ${targetFlag}`
const result = spawnSync(command, {
  encoding: 'utf8',
  shell: true,
})

if (result.status !== 0) {
  console.error(result.stderr || 'Failed to generate Supabase types.')
  process.exit(result.status ?? 1)
}

mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, result.stdout, 'utf8')
console.log(`Updated ${outFile} from ${targetFlag} Supabase schema.`)
