// Forced-colors support must survive into both built files: editing style.css
// without running `node build.cjs` would leave the distributed HTML unchanged.
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('forced-colors: selection is restated with outlines and data colours are kept',()=>{
 const css=read('style.css');
 const block=css.slice(css.indexOf('@media (forced-colors:active)'));
 assert.ok(block.length>0,'style.css has a forced-colors block');
 // Selection that is otherwise only a background tint.
 assert.match(block,/\.nav-link\.active[^{]*\{[^}]*outline:2px solid Highlight/);
 assert.match(block,/button\[aria-pressed="true"\]/);
 assert.match(block,/:focus-visible[^{]*\{[^}]*outline:2px solid Highlight/);
 // Heatmap levels, treemap tiles and legend swatches encode values by colour.
 for(const sel of ['.grass-grid button','.tm-tile','.swatch'])assert.ok(block.includes(sel),sel);
 assert.match(block,/forced-color-adjust:none/);
 for(const built of ['index.html','docs/index.html'])assert.ok(read(built).includes('@media (forced-colors:active)'),built+' rebuilt (run node build.cjs)');
});
