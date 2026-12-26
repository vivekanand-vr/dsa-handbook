// The code a problem's page shows, joined the way Viz.astro joins it. The tests use this and not
// the raw file, so a player that names code the page leaves out fails here and not in the build.
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from './catalog.ts';
import { parseFile } from './parse.ts';

export const pageCode = (file: string) =>
  parseFile(fs.readFileSync(path.join(REPO, file), 'utf8'), path.basename(file, '.cpp')).approaches.map((a) => a.code).join('\n\n');
