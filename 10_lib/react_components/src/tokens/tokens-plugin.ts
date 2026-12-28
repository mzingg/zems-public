import type {Plugin} from 'vite';
import {IDENTITY_DIR, identityTokenFiles, readIdentityTokens} from './dtcg.ts';
import {tokensToCss} from './to-css.ts';

export const TOKENS_MODULE_ID = 'virtual:zems-tokens.css';
const RESOLVED_ID = `\0${TOKENS_MODULE_ID}`;

export function zemsTokens(identityDir: string = IDENTITY_DIR): Plugin {
  const files = identityTokenFiles(identityDir);
  return {
    name: 'zems-tokens',
    resolveId(id) {
      return id === TOKENS_MODULE_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      for (const file of files) this.addWatchFile(file);
      return tokensToCss(readIdentityTokens(identityDir));
    },
    configureServer(server) {
      server.watcher.add([...files]);
      server.watcher.on('change', (file) => {
        if (!files.includes(file)) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({type: 'full-reload'});
      });
    },
  };
}
