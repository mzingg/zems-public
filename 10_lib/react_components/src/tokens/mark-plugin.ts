import {readFileSync} from 'node:fs';
import path from 'node:path';
import type {Plugin} from 'vite';
import {IDENTITY_DIR} from './dtcg.ts';

export const MARK_MODULE_ID = 'virtual:zems-mark';
const RESOLVED_ID = `\0${MARK_MODULE_ID}`;
const DATA_URL_PREFIX = 'data:image/svg+xml,';

export function zemsMark(identityDir: string = IDENTITY_DIR): Plugin {
  const markFile = path.join(identityDir, 'logo', 'zems-mark.svg');
  return {
    name: 'zems-mark',
    resolveId(id) {
      return id === MARK_MODULE_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      this.addWatchFile(markFile);
      const svg = readFileSync(markFile, 'utf8');
      return `export default ${JSON.stringify(DATA_URL_PREFIX + encodeURIComponent(svg))};`;
    },
    configureServer(server) {
      server.watcher.add(markFile);
      server.watcher.on('change', (file) => {
        if (file !== markFile) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({type: 'full-reload'});
      });
    },
  };
}
