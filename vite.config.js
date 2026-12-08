import { defineConfig } from 'vite';

// GitHub Actions에서는 '/<저장소 이름>/', 그 외(로컬, Netlify)에서는 상대 경로.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1];

export default defineConfig({
  base: repo ? `/${repo}/` : './',
});
