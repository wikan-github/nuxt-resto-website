// ============================================================================
// modules/print-routes.ts — print every exposed route in the terminal
// ============================================================================
// WHY: `nuxt dev` only prints the "Local:" URL — it never tells you which
// pages / API endpoints actually exist. This local Nuxt module hooks into the
// Nuxt lifecycle and prints a route table once the app is built.
//
// 📚 HOW A LOCAL MODULE WORKS:
// - Nuxt auto-registers every file inside <rootDir>/modules/ (no config edit).
// - `setup()` runs in Node at build/dev time → we can register hooks.
// - Hooks used here (order matters!):
//     pages:extend       → page routes are resolved (app/pages/**)
//     nitro:build:before → server handlers are scanned (server/api/**)
//     build:done         → everything is known → print the table
//   ⚠️ Do NOT collect in this orderless way on `listen`: the Nuxt CLI opens
//   the port before the bundle is built, so pages/server routes are still empty.
//
// TO DISABLE: set NUXT_PRINT_ROUTES=0 in the environment.
// ============================================================================

import { relative, sep } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'

// ── tiny ANSI colour helper (no dependency, respects NO_COLOR / pipes) ───────
const COLOR = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR
const paint = (code: string, text: string) => (COLOR ? code + text + '\x1b[0m' : text)
const dim = (s: string) => paint('\x1b[2m', s)
const bold = (s: string) => paint('\x1b[1m', s)
const cyan = (s: string) => paint('\x1b[36m', s)
const green = (s: string) => paint('\x1b[32m', s)
const yellow = (s: string) => paint('\x1b[33m', s)

interface RouteRow {
  path: string
  file?: string
  method?: string
}

// Page routes are nested (children) → flatten into a single list.
// Child paths are already absolute in Nuxt (e.g. "/about/team").
function flattenPages (pages: any[], out: RouteRow[]) {
  for (const page of pages ?? []) {
    if (page?.path) out.push({ path: page.path, file: page.file })
    if (page?.children?.length) flattenPages(page.children, out)
  }
}

// nitro handlers can be a file path (string) or an inline function.
const handlerFile = (handler: unknown) => (typeof handler === 'string' ? handler : undefined)

const sortByPath = (rows: RouteRow[]) => rows.sort((a, b) => a.path.localeCompare(b.path))

function printTable (title: string, rows: RouteRow[], rootDir: string) {
  if (!rows.length) return

  const files = rows.map(r => (r.file ? relative(rootDir, r.file) : ''))
  const pathWidth = Math.max(...rows.map(r => r.path.length))
  const methodWidth = Math.max(...rows.map(r => (r.method ?? '').length))

  console.log('')
  console.log(cyan(bold(`  ${title}`)) + dim(` (${rows.length})`))
  rows.forEach((row, i) => {
    const method = row.method ? green(row.method.toUpperCase().padEnd(methodWidth)) + '  ' : ''
    console.log('   ' + row.path.padEnd(pathWidth + 3) + method + dim(files[i] ?? ''))
  })
}

export default defineNuxtModule({
  meta: {
    name: 'print-routes',
    configKey: 'printRoutes',
  },

  // Options (override in nuxt.config: `printRoutes: { showFiles: false }`)
  defaults: {
    enabled: true,
    showFiles: true,
  },

  setup (options, nuxt) {
    // Kill-switch without touching the code.
    if (!options.enabled || process.env.NUXT_PRINT_ROUTES === '0') return

    const rootDir: string = nuxt.options.rootDir
    const pageRows: RouteRow[] = []
    const serverRows: RouteRow[] = []
    let lastSignature = ''

    // ── 1. Page routes (app/pages/**) ────────────────────────────────────────
    nuxt.hook('pages:extend', (pages) => {
      pageRows.length = 0
      flattenPages(pages as any[], pageRows)
    })

    // ── 2. Print the route table (called by the hooks below) ────────────────
    const printAll = () => {
      // In dev, adding/removing a page re-runs pages:extend → only re-print
      // when the route list actually changed (avoids spam on every rebuild).
      const signature = JSON.stringify([
        pageRows.map(r => r.path),
        serverRows.map(r => `${r.method} ${r.path}`),
      ])
      if (signature === lastSignature) return
      lastSignature = signature

      // 0.0.0.0 is not clickable → show localhost instead.
      const url = (nuxt.options.devServer?.url
        || `http://localhost:${nuxt.options.devServer?.port ?? 3000}`).replace('0.0.0.0', 'localhost')

      console.log('')
      console.log(cyan(bold('━━━ Nuxt routes ━━━')) + ' ' + dim(url))

      printTable('Pages', sortByPath(pageRows), rootDir)

      printTable(
        'Server routes',
        sortByPath(options.showFiles === false
          ? serverRows.map(r => ({ ...r, file: undefined }))
          : serverRows),
        rootDir,
      )

      // Redirect rules declared in nuxt.config `routeRules`.
      const redirects = Object.entries(nuxt.options.routeRules ?? {})
        .filter(([, rule]) => rule && typeof rule === 'object' && 'redirect' in rule)
      if (redirects.length) {
        const width = Math.max(...redirects.map(([from]) => from.length))
        console.log('')
        console.log(cyan(bold('  Redirects')) + dim(` (${redirects.length})`))
        for (const [from, rule] of redirects) {
          console.log('   ' + from.padEnd(width + 3) + yellow('→  ') + dim(String((rule as any).redirect)))
        }
      }

      // i18n serves every page again under the non-default locale prefix.
      const i18n = nuxt.options.i18n as any
      if (i18n?.strategy === 'prefix_except_default' || i18n?.strategy === 'prefix') {
        const codes = (i18n.locales ?? [])
          .map((l: any) => (typeof l === 'string' ? l : l.code))
          .filter((code: string) => code !== i18n.defaultLocale)
        if (codes.length) {
          console.log('')
          console.log(dim(`   i18n: prefixed copies also served → ${codes.map((c: string) => `/${c}/*`).join(', ')}`))
        }
      }

      console.log('')
    }

    // ── 3. Server routes (server/api/**, server/routes/**) ───────────────────
    // `scannedHandlers` only exists after Nitro scanned the server dir, so this
    // hook (not `nitro:init`) is the correct timing.
    nuxt.hook('nitro:build:before', (nitro) => {
      serverRows.length = 0
      const seen = new Set<string>()

      for (const handler of (nitro as any).scannedHandlers ?? []) {
        if (!handler?.route) continue

        const file = handlerFile(handler.handler)
        // Skip Nuxt/i18n internals and the catch-all renderer handler.
        if (!file || !file.startsWith(rootDir + sep)) continue

        const method = handler.method ? String(handler.method) : ''
        const key = `${method} ${handler.route}`
        if (seen.has(key)) continue
        seen.add(key)

        serverRows.push({ path: handler.route, file, method })
      }

      // Everything is known at this point → print. (Not on `build:done`: the
      // Nuxt CLI builds the Nitro server AFTER that hook in dev.)
      printAll()
    })

    // Dev-only extra: re-print when a page is added/renamed/removed while
    // the dev server keeps running (signature check dedupes everything else).
    nuxt.hook('pages:resolved', () => {
      if (nuxt.options.dev && lastSignature) printAll()
    })
  },
})
