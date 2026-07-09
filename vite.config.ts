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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_COMMIT_HEAD__: JSON.stringify(resolveCommitHead()),
  },
})
