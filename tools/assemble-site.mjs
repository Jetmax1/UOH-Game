// Puts the two builds together into site/, the folder GitHub Pages publishes (.github/workflows/deploy.yml):
//   site/          UOH Stories, the 3D game (dist-campus/, from npm run campus:build)
//   site/classic/  the earlier 2D game (dist/, from npm run build)
// Both builds use relative paths (Vite base './'), so each works from its own folder.
// Run with: npm run site:build   (builds both, then calls this)
import { cpSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'site');
for (const d of ['dist', 'dist-campus']) if (!existsSync(join(ROOT, d, 'index.html'))) throw new Error(`${d}/ is missing: run npm run site:build`);
rmSync(SITE, { recursive: true, force: true });
cpSync(join(ROOT, 'dist-campus'), SITE, { recursive: true });
cpSync(join(ROOT, 'dist'), join(SITE, 'classic'), { recursive: true });
writeFileSync(join(SITE, '.nojekyll'), ''); // serve every file as is
console.log('Wrote site/: UOH Stories at /, the 2D game at /classic/');
