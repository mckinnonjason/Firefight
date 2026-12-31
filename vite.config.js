import { defineConfig } from 'vite'
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'Firefight'
export default defineConfig({base: '/' + repo + '/'})
