import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createElement} from 'react';
import type {ReactElement} from 'react';
import {renderToStaticMarkup, renderToString} from 'react-dom/server';
import type {Plugin} from 'vite';

type Page = {render: (element: ReactElement) => string; entry: string};

const TEMPLATE = path.resolve(import.meta.dirname, '../index.html');
const PAGES: Readonly<Record<string, Page>> = {
  '/': {render: renderToString, entry: '/preview/main.tsx'},
  '/static.html': {render: renderToStaticMarkup, entry: '/preview/static.ts'},
};

export function previewPages(): Plugin {
  return {
    name: 'zems-preview-pages',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = request.url?.split('?')[0] ?? '';
        const page = Object.hasOwn(PAGES, url) ? PAGES[url] : undefined;
        if (!page) {
          next();
          return;
        }
        try {
          const {Preview} = (await server.ssrLoadModule('/preview/preview.tsx')) as {Preview: () => ReactElement};
          const template = await readFile(TEMPLATE, 'utf8');
          const html = template
            .replace('<!--preview-->', () => page.render(createElement(Preview)))
            .replace('<!--entry-->', () => `<script type="module" src="${page.entry}"></script>`);
          response.setHeader('Content-Type', 'text/html');
          response.end(await server.transformIndexHtml(url, html));
        } catch (error) {
          if (error instanceof Error) server.ssrFixStacktrace(error);
          next(error);
        }
      });
    },
  };
}
