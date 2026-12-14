import { readFileSync, writeFileSync, copyFileSync, mkdirSync, renameSync, unlinkSync, openSync, closeSync, fchmodSync, readdirSync, readlinkSync, rmSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inHome, inPayload, GENERATED_MARKER } from './manifest.mjs'
import { writeGenerated, backupPathFor, lstat, walk, tilde } from './fsutil.mjs'
import { workflowEntries } from './skill-paths.mjs'

const COMPATIBILITY = '## Google CLI runtime compatibility'
const CAPABILITIES = '## Available runtime capabilities'

/** Gemini replaces its system prompt; Antigravity has no GEMINI_SYSTEM_MD support. */
export function assembleGemini(input) {
  // A Windows checkout with core.autocrlf yields CRLF payload; emit LF only, never a mix.
  const [base, policy, overlay] = [input.base, input.policy, input.overlay].map((s) => s.replace(/\r\n/g, '\n'))
  if (!overlay.startsWith(COMPATIBILITY) || !overlay.includes(CAPABILITIES)) {
    throw new Error('Gemini overlay is missing its compatibility or capabilities heading')
  }
  for (const key of ['AvailableTools', 'AgentSkills', 'SubAgents']) {
    if (!overlay.includes('${' + key + '}')) throw new Error(`Gemini overlay is missing ${key}`)
  }
  const marker = `<!-- ${GENERATED_MARKER} -->`
  const compatibility = overlay.slice(0, overlay.indexOf(CAPABILITIES)).trim()
  return {
    system: `${marker}\n\n${base.trim()}\n\n${overlay.trim()}\n`,
    rules: `${marker}\n\n${base.trim()}\n\n${policy.trim()}\n\n${compatibility}\n`,
  }
}

export function geminiPrompts() {
  return assembleGemini({
    base: readFileSync(inPayload('shared/BEAST.md'), 'utf8'),
    policy: readFileSync(inPayload('shared/USER.md'), 'utf8'),
    overlay: readFileSync(inPayload('gemini/system.overlay.md'), 'utf8'),
  })
}

/** T3 Code runs Antigravity with GEMINI_HOME pointed at ~/.t3/userdata/providers/antigravity/<id>. */
export function t3AntigravityConfigDirs() {
  const root = inHome('.t3/userdata/providers/antigravity')
  let entries = []
  try { entries = readdirSync(root, { withFileTypes: true }) } catch { return [] }
  const dirs = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    const cfg = join(root, e.name, 'config')
    if (lstat(cfg)?.isDirectory()) dirs.push(cfg)
  }
  return dirs.sort()
}


const SKILL_MARKER = '.beast-managed'

function isBeastManagedDir(dir) {
  try {
    return readFileSync(join(dir, SKILL_MARKER), 'utf8').slice(0, 512).includes(GENERATED_MARKER)
  } catch { return false }
}

function sameBytes(a, b) {
  try { return readFileSync(a).equals(readFileSync(b)) } catch { return false }
}

/**
 * Antigravity's read_file tool enforces a hardcoded boundary check rejecting symlinks
 * that escape ~/.t3/userdata/providers/antigravity/<id>/config/. Materialize Beast's
 * workflow skills there as real files so advertised config/skills/<name>/SKILL.md paths
 * read cleanly. Never follows or mutates a symlinked ~/.gemini/config/skills target.
 */
export function writeT3AntigravitySkills(allowed = null) {
  const srcRoot = inPayload('agents/skills')
  const workflows = workflowEntries(srcRoot).filter((e) => !allowed || allowed.has(e.name))
  const activeNames = new Set(workflows.map((e) => e.name))
  const geminiSkills = resolve(inHome('.gemini/config/skills'))
  const results = []

  for (const dir of t3AntigravityConfigDirs()) {
    const skillsDir = join(dir, 'skills')
    const st = lstat(skillsDir)
    if (st?.isSymbolicLink()) {
      const target = resolve(dirname(skillsDir), readlinkSync(skillsDir))
      if (target === geminiSkills) {
        unlinkSync(skillsDir)
      } else {
        const backup = backupPathFor(skillsDir)
        if (!backup || existsSync(backup)) {
          results.push({ ok: false, reason: `refusing to displace symlink ${tilde(skillsDir)}` })
          continue
        }
        mkdirSync(dirname(backup), { recursive: true })
        renameSync(skillsDir, backup)
      }
    } else if (st && !st.isDirectory()) {
      results.push({ ok: false, reason: `refusing to replace non-directory ${tilde(skillsDir)}` })
      continue
    }

    mkdirSync(skillsDir, { recursive: true })

    for (const e of workflows) {
      const srcDir = join(srcRoot, e.name)
      const dstDir = join(skillsDir, e.name)
      const dstStat = lstat(dstDir)
      let backup = null

      if (dstStat?.isSymbolicLink()) {
        unlinkSync(dstDir)
      } else if (dstStat && !isBeastManagedDir(dstDir)) {
        backup = backupPathFor(dstDir)
        if (!backup || existsSync(backup)) {
          results.push({ ok: false, reason: `${tilde(dstDir)} is not ours and backup cannot be written` })
          continue
        }
        mkdirSync(dirname(backup), { recursive: true })
        renameSync(dstDir, backup)
      }

      const expected = [...walk(srcDir)]
      const expectedRels = new Set(expected.map(([, rel]) => rel))
      if (lstat(dstDir)?.isDirectory()) {
        for (const [abs, rel] of walk(dstDir)) {
          if (rel === SKILL_MARKER || expectedRels.has(rel)) continue
          try { unlinkSync(abs) } catch { /* ignore */ }
        }
      }

      mkdirSync(dstDir, { recursive: true })
      writeFileSync(join(dstDir, SKILL_MARKER), `${GENERATED_MARKER}\n`)
      for (const [abs, rel] of expected) {
        const out = join(dstDir, rel)
        if (lstat(out)?.isSymbolicLink()) unlinkSync(out)
        mkdirSync(dirname(out), { recursive: true })
        writeFileSync(out, readFileSync(abs))
      }
      results.push({ ok: true, ...(backup ? { backup } : {}) })
    }

    // Retire previously Beast-managed workflow copies no longer in selection.
    for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || activeNames.has(entry.name)) continue
      const candidate = join(skillsDir, entry.name)
      if (isBeastManagedDir(candidate)) rmSync(candidate, { recursive: true, force: true })
    }
  }

  return results
}

export function checkT3AntigravitySkills(allowed = null) {
  const srcRoot = inPayload('agents/skills')
  const workflows = workflowEntries(srcRoot).filter((e) => !allowed || allowed.has(e.name))
  const issues = []

  for (const dir of t3AntigravityConfigDirs()) {
    const skillsDir = join(dir, 'skills')
    const st = lstat(skillsDir)
    if (st?.isSymbolicLink()) {
      issues.push(`T3 Antigravity skills dir is a symlink (blocked by read_file boundary): ${tilde(skillsDir)} — reinstall with Gemini selected`)
      continue
    }
    if (!st?.isDirectory()) {
      issues.push(`T3 Antigravity skills dir missing: ${tilde(skillsDir)} — reinstall with Gemini selected`)
      continue
    }
    for (const e of workflows) {
      const srcDir = join(srcRoot, e.name)
      const dstDir = join(skillsDir, e.name)
      const dstStat = lstat(dstDir)
      if (!dstStat?.isDirectory() || dstStat.isSymbolicLink()) {
        issues.push(`T3 Antigravity skill missing or symlinked: ${tilde(dstDir)} — reinstall with Gemini selected`)
        continue
      }
      for (const [abs, rel] of walk(srcDir)) {
        const out = join(dstDir, rel)
        const outStat = lstat(out)
        if (!outStat?.isFile() || outStat.isSymbolicLink() || !sameBytes(abs, out)) {
          issues.push(`T3 Antigravity skill file missing or stale: ${tilde(out)} — reinstall with Gemini selected`)
        }
      }
    }
  }
  return issues
}

export function writeGeminiPrompts() {
  const { system, rules } = geminiPrompts()
  return [
    writeGenerated(inHome('.gemini/system.md'), system),
    writeGenerated(inHome('.gemini/config/AGENTS.md'), rules),
    ...t3AntigravityConfigDirs().map((dir) => writeGenerated(join(dir, 'AGENTS.md'), rules)),
  ]
}

/** Preserve every unrelated key, permissions, and the original before replacing config. */
function editConfig(rel, transform) {
  const file = inHome(rel)
  const st = lstat(file)
  if (st && !st.isFile()) return { ok: false, reason: `refusing to replace non-regular config ${rel}` }
  let tmp, created = false
  try {
    const before = st ? readFileSync(file, 'utf8') : ''
    const after = transform(before)
    if (before === after) return { ok: true }
    const backup = st ? backupPathFor(file) : null
    if (backup && lstat(backup)) return { ok: false, reason: `${rel} backup already exists — resolve by hand` }
    mkdirSync(dirname(file), { recursive: true })
    if (backup) {
      mkdirSync(dirname(backup), { recursive: true })
      copyFileSync(file, backup)
    }
    tmp = `${file}.beast-tmp`
    // Exclusive creation prevents following a pre-existing temporary symlink.
    const fd = openSync(tmp, 'wx', st ? st.mode & 0o777 : 0o600)
    created = true
    try {
      writeFileSync(fd, after)
      if (st) fchmodSync(fd, st.mode & 0o777)
    } finally { closeSync(fd) }
    renameSync(tmp, file)
    return { ok: true, ...(backup ? { backup } : {}) }
  } catch (err) {
    // Never print config content: .env and settings may contain credentials.
    if (created) { try { unlinkSync(tmp) } catch { /* no temporary file */ } }
    return { ok: false, reason: `${err.code ?? err.name} updating ${rel}` }
  }
}

/** Only requested by install --write-config; bare install never rewrites user state. */
export function writeGeminiConfig() {
  return [
    editConfig('.gemini/settings.json', (text) => {
      const settings = text ? JSON.parse(text) : {}
      if (!settings || typeof settings !== 'object' || Array.isArray(settings) ||
          (settings.context !== undefined && (!settings.context || typeof settings.context !== 'object' || Array.isArray(settings.context)))) {
        throw new Error('invalid Gemini settings structure')
      }
      const names = ['GEMINI.md', 'AGENTS.md']
      if (JSON.stringify(settings.context?.fileName) === JSON.stringify(names)) return text
      settings.context = { ...settings.context, fileName: names }
      return JSON.stringify(settings, null, 2) + '\n'
    }),
    editConfig('.gemini/.env', (text) => {
      const line = `GEMINI_SYSTEM_MD=${inHome('.gemini/system.md')}`
      const pattern = /^(?:export\s+)?GEMINI_SYSTEM_MD=.*$/gm
      const matches = [...text.matchAll(pattern)]
      if (matches.length > 1) throw new Error('duplicate GEMINI_SYSTEM_MD')
      return matches.length ? text.replace(pattern, () => line) : `${text}${text && !text.endsWith('\n') ? '\n' : ''}${line}\n`
    }),
  ]
}

// Shell launchers refresh the composed files without reinstalling skills or changing
// selection.json. Direct/GUI launches use the last generated output; reinstall to refresh.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = [...writeGeminiPrompts(), ...writeT3AntigravitySkills()]
  for (const r of results) {
    if (r.backup) console.error(`beast: moved aside ${r.backup}`)
    if (!r.ok) console.error(`beast: ${r.reason}`)
  }
  if (results.some((r) => !r.ok)) process.exitCode = 1
}
