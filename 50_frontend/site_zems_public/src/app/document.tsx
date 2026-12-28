import {SiteFooter, SiteHeader} from '@zems/react-components';
import type {ReactNode} from 'react';
import type {PageAssets} from '@/app/prerender';

const GITHUB = 'https://github.com/mzingg/zems-public';

export type PageHead = {title: string; description: string; markdownHref: string | null};

export function Document({head, assets, children}: {head: PageHead; assets: PageAssets; children: ReactNode}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{head.title}</title>
        <meta name="description" content={head.description} />
        {head.markdownHref && <link rel="alternate" type="text/markdown" href={head.markdownHref} />}
        <link rel="icon" href="/favicon.ico" sizes="48x48" type="image/x-icon" />
        <link rel="icon" href="/icon.svg" sizes="any" type="image/svg+xml" />
        {assets.styles.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {assets.scripts.map((src) => (
          <script key={src} type="module" src={src} />
        ))}
      </head>
      <body>
        <SiteHeader links={[{label: 'GitHub', href: GITHUB}]} />
        {children}
        <div data-testid="footer">
          <SiteFooter links={[{label: 'Releases', href: `${GITHUB}/releases`}]}>Apache License 2.0</SiteFooter>
        </div>
      </body>
    </html>
  );
}
