// CLI for exploring Wikimedia Commons; see commons-lib.mjs
// Usage: node scripts/commons.mjs subcats|files 'Category:X' [limit] | info 'File:A.jpg' ...
import { q, fileInfo } from './commons-lib.mjs'

const [, , cmd, ...args] = process.argv;
if (cmd === 'subcats' || cmd === 'files') {
  const data = await q({
    action: 'query',
    list: 'categorymembers',
    cmtitle: args[0],
    cmtype: cmd === 'subcats' ? 'subcat' : 'file',
    cmlimit: args[1] ?? '200',
  });
  const titles = data.query.categorymembers.map((m) => m.title);
  if (cmd === 'subcats') console.log(titles.join('\n'));
  else {
    for (const f of await fileInfo(titles)) {
      console.log(`${f.title} | ${f.width}x${f.height} | ${f.license} | ${f.artist.slice(0, 40)}`);
    }
  }
} else if (cmd === 'info') {
  console.log(JSON.stringify(await fileInfo(args), null, 2));
}
