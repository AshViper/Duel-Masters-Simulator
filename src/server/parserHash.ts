import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const ID = 'virtual:parser-hash';

/** カードの読み取りに関わるコード（src/core）の指紋。変わったら、ブラウザに保存した読み取り結果を作り直す（appStore.ts） */
export function parserHashPlugin(): Plugin {
  return {
    name: 'parser-hash',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return;
      const root = new URL('../core/', import.meta.url);
      const hash = createHash('sha1');
      for (const f of (readdirSync(root, { recursive: true }) as string[]).sort()) {
        if (!f.endsWith('.ts') || f.endsWith('.test.ts')) continue;
        const file = decodeURIComponent(new URL(f.replaceAll('\\', '/'), root).pathname).replace(/^\/(?=[A-Za-z]:)/, '');
        hash.update(readFileSync(file));
        // 開発中に読み取りを直したら、指紋も作り直させる
        this.addWatchFile(file);
      }
      return `export default ${JSON.stringify(hash.digest('hex'))};`;
    },
  };
}
