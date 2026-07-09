import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function resolveCommitHead() {
  const envCommit = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.GITHUB_SHA

  if (envCommit) {
    return envCommit.slice(0, 7)
  }

  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return 'unknown'
  }
}

function resolveBuildTarget() {
  return process.env.VERCEL ? 'vercel' : 'local-dev'
}

function resolveWorkspaceState() {
  if (resolveBuildTarget() !== 'local-dev') {
    return 'deployed'
  }

  try {
    const status = execSync('git status --porcelain', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()

    return status ? 'dirty' : 'clean'
  } catch {
    return 'unknown'
  }
}

function resolveBuildStamp() {
  return new Date().toISOString()
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_COMMIT_HEAD__: JSON.stringify(resolveCommitHead()),
    __APP_BUILD_TARGET__: JSON.stringify(resolveBuildTarget()),
    __APP_BUILD_STATE__: JSON.stringify(resolveWorkspaceState()),
    __APP_BUILD_STAMP__: JSON.stringify(resolveBuildStamp()),
  },
})
