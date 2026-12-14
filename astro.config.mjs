import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGithubAlerts from './src/utils/remark-github-alerts.mjs';

const projectRepository = 'lucas-vasconcelos-pirani-carneiro/site-pessoal';
const isProjectRepository = process.env.GITHUB_REPOSITORY?.toLowerCase() === projectRepository;

export default defineConfig({
  site: 'https://lucas-vasconcelos-pirani-carneiro.github.io',
  base: isProjectRepository ? '/site-pessoal' : '/',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkGithubAlerts],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
