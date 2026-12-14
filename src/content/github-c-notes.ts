import path from 'node:path';
import type { Loader } from 'astro/loaders';

const owner = 'lucas-vasconcelos-pirani-carneiro';
const repository = 'linguagens-de-programacao';
const branch = 'main';
const notesDirectory = 'C/anotacoes/';
const apiTreeUrl = `https://api.github.com/repos/${owner}/${repository}/git/trees/${branch}?recursive=1`;
const rawBaseUrl = `https://raw.githubusercontent.com/${owner}/${repository}/${branch}/`;

interface GitTreeResponse {
  truncated?: boolean;
  tree?: Array<{ path: string; type: string }>;
}

function createRawUrl(repositoryPath: string) {
  return rawBaseUrl + repositoryPath.split('/').map(encodeURIComponent).join('/');
}

function rewriteImagePaths(markdown: string, markdownPath: string) {
  return markdown.replace(/(!\[[^\]]*\]\()([^\s)]+)(\))/g, (image, prefix: string, rawPath: string, suffix: string) => {
    const source = rawPath.replace(/^<|>$/g, '');
    if (/^(?:https?:|data:|\/\/|#)/i.test(source)) return image;

    let repositoryPath = source.startsWith('/img/')
      ? `C${source}`
      : source.startsWith('/')
        ? source.slice(1)
        : path.posix.normalize(path.posix.join(path.posix.dirname(markdownPath), decodeURIComponent(source)));

    if (repositoryPath.startsWith('../') || !repositoryPath.startsWith('C/')) return image;
    return `${prefix}${createRawUrl(repositoryPath)}${suffix}`;
  });
}

function createEntryId(filePath: string) {
  return path.posix.basename(filePath, '.md')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function githubCNotesLoader(): Loader {
  return {
    name: 'github-c-notes',
    load: async ({ store, renderMarkdown, logger }) => {
      const treeResponse = await fetch(apiTreeUrl, {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'site-pessoal-astro-loader',
        },
      });

      if (!treeResponse.ok) {
        throw new Error(`Falha ao listar arquivos no GitHub: HTTP ${treeResponse.status}.`);
      }

      const tree = await treeResponse.json() as GitTreeResponse;
      if (tree.truncated) throw new Error('A API do GitHub truncou a lista de arquivos do repositório.');

      const markdownFiles = (tree.tree ?? [])
        .filter((entry) => entry.type === 'blob' && entry.path.startsWith(notesDirectory) && entry.path.endsWith('.md'))
        .sort((a, b) => a.path.localeCompare(b.path, 'pt-BR', { numeric: true }));

      if (markdownFiles.length === 0) throw new Error(`Nenhum arquivo Markdown encontrado em ${notesDirectory}.`);

      const entries = await Promise.all(markdownFiles.map(async ({ path: filePath }) => {
        const sourceUrl = createRawUrl(filePath);
        const response = await fetch(sourceUrl);
        if (!response.ok) throw new Error(`Falha ao baixar ${filePath}: HTTP ${response.status}.`);

        const source = await response.text();
        const markdown = rewriteImagePaths(source, filePath);
        const rendered = await renderMarkdown(markdown);

        return {
          id: createEntryId(filePath),
          data: { sourcePath: filePath },
          rendered,
        };
      }));

      store.clear();
      for (const entry of entries) store.set(entry);
      logger.info(`Sincronizadas ${entries.length} anotações da branch ${branch}.`);
    },
  } satisfies Loader;
}
