import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer, type Plugin, type ViteDevServer} from 'vite';
import {defineConfig} from 'vitest/config';
import type * as Prerender from './src/app/prerender';
import {checkLibraryColours} from './src/app/library-colours.ts';
import {collectSources, repoRoot} from './src/docs-source/sources.ts';
import {IDENTITY_DIR, readIdentityTokens} from '../../10_lib/react_components/src/tokens/dtcg.ts';
import {zemsMark} from '../../10_lib/react_components/src/tokens/mark-plugin.ts';
import {zemsTokens} from '../../10_lib/react_components/src/tokens/tokens-plugin.ts';

const PORT = 40201;
const HOST = '127.0.0.1';
const PRERENDER = '/src/app/prerender.tsx';
const CLIENT_ENTRY = 'src/app/client.tsx';
const COMPONENTS_SRC = fileURLToPath(new URL('../../10_lib/react_components/src', import.meta.url));
const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const MARK_FILE = path.join(IDENTITY_DIR, 'logo', 'zems-mark.svg');
const ICON_FILE = 'icon.svg';
const RESOLVE = {
  alias: [
    {find: /^@zems\/react-components$/, replacement: path.join(COMPONENTS_SRC, 'index.ts')},
    {find: /^@zems\/react-components\/enhance$/, replacement: path.join(COMPONENTS_SRC, 'enhance/enhance.ts')},
    {find: /^@zems\/react-components\/stylesheet$/, replacement: path.join(COMPONENTS_SRC, 'styles/stylesheet.ts')},
    {find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url))},
  ],
  dedupe: ['react', 'react-dom'],
};
const sharedPlugins = () => [react(), zemsTokens(), zemsMark()];
const SKIPPED_PREFIXES = ['/@', '/src/', '/node_modules/'];
const SOURCE_PATH = /^(README\.md|docs\/.+\.md|10_lib\/[^/]+\/(README\.md|pom\.xml|docs\/.+\.md))$/;
const SERVER_RENDERED =
  /^src\/(docs-source\/.+|app\/(prerender|document|doc-page|doc-layout|doc-nav|content-markup|markup|library-badge|library-colours|site-content|home-page|library-page|motivation-page)\.tsx?)$/;

function mayBePage(method: string | undefined, pathname: string): boolean {
  if (method !== 'GET' || SKIPPED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return false;
  const extension = path.posix.extname(pathname);
  return extension === '' || extension === '.html';
}

function sourceWatchPaths(root: string): string[] {
  const librariesDir = path.join(root, '10_lib');
  const libraries = fs.existsSync(librariesDir)
    ? fs.readdirSync(librariesDir, {withFileTypes: true}).filter((entry) => entry.isDirectory())
    : [];
  return [
    path.join(root, 'README.md'),
    path.join(root, 'docs'),
    ...libraries.flatMap(({name}) =>
      ['README.md', 'pom.xml', 'docs'].map((file) => path.join(librariesDir, name, file))
    ),
  ];
}

function reloadsPages(file: string, root: string, moduleDir: string): boolean {
  const fromRoot = path.relative(root, file).split(path.sep).join('/');
  const fromModule = path.relative(moduleDir, file).split(path.sep).join('/');
  return SOURCE_PATH.test(fromRoot) || SERVER_RENDERED.test(fromModule);
}

function checkColours(root: string): void {
  const libraries = [...new Set(collectSources(root).flatMap(({library}) => (library === null ? [] : [library])))];
  const colours = Object.keys(readIdentityTokens().schemes.light['color'] as Record<string, unknown>);
  checkLibraryColours(libraries, new Set(colours));
}

function serveRenderedPages(server: ViteDevServer) {
  const root = repoRoot();
  server.watcher.add(sourceWatchPaths(root));
  const reload = (file: string) => {
    if (reloadsPages(file, root, server.config.root)) server.ws.send({type: 'full-reload'});
  };
  server.watcher.on('change', reload).on('add', reload).on('unlink', reload);

  server.middlewares.use(async (request, response, next) => {
    const url = request.url ?? '/';
    const {pathname} = new URL(url, 'http://localhost');
    if (request.method === 'GET' && pathname === '/' + ICON_FILE) {
      response.writeHead(200, {'content-type': 'image/svg+xml'});
      response.end(fs.readFileSync(MARK_FILE));
      return;
    }
    if (!mayBePage(request.method, pathname)) return next();
    try {
      checkColours(root);
      const prerender = (await server.ssrLoadModule(PRERENDER)) as typeof Prerender;
      const site = prerender.loadSite(root);
      const slug = prerender.slugOfPath(pathname, site);
      if (slug === undefined) return next();
      const html = prerender.renderDocument(site, slug, {scripts: ['/' + CLIENT_ENTRY], styles: []});
      response.writeHead(200, {'content-type': 'text/html'});
      response.end(await server.transformIndexHtml(url, html));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      server.config.logger.error(message);
      response.writeHead(500, {'content-type': 'text/plain'});
      response.end(message);
    }
  });
}

async function loadPrerender(): Promise<typeof Prerender> {
  const server = await createServer({
    configFile: false,
    appType: 'custom',
    logLevel: 'warn',
    plugins: sharedPlugins(),
    resolve: RESOLVE,
    server: {middlewareMode: true, hmr: false, watch: null},
  });
  try {
    return (await server.ssrLoadModule(PRERENDER)) as typeof Prerender;
  } finally {
    await server.close();
  }
}

function docSite(): Plugin {
  return {
    name: 'doc-site',
    configureServer: serveRenderedPages,
    async generateBundle(_options, bundle) {
      if (this.environment.name !== 'client') return;
      const entry = Object.values(bundle).find((output) => output.type === 'chunk' && output.isEntry);
      if (!entry || entry.type !== 'chunk') this.error('The client build produced no entry chunk');
      const assets = {
        scripts: ['/' + entry.fileName],
        styles: [...(entry.viteMetadata?.importedCss ?? [])].map((fileName) => '/' + fileName),
      };
      checkColours(repoRoot());
      this.emitFile({type: 'asset', fileName: ICON_FILE, source: fs.readFileSync(MARK_FILE)});
      const prerender = await loadPrerender();
      for (const {fileName, content} of prerender.siteFiles(repoRoot(), assets)) {
        this.emitFile({type: 'asset', fileName, source: content});
      }
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [...sharedPlugins(), docSite()],
  resolve: RESOLVE,
  build: {outDir: 'target/site', emptyOutDir: true, rollupOptions: {input: CLIENT_ENTRY}},
  server: {host: HOST, port: PORT, strictPort: true, fs: {allow: [REPO_ROOT]}},
  preview: {host: HOST, port: PORT, strictPort: true},
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    fsModuleCachePath: 'target/vitest-cache',
  },
});
