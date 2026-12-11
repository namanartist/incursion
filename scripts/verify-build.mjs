import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve('dist');
const html=readFileSync(resolve(root,'index.html'),'utf8');
assert.match(html,/INCURSION/);
const assets=readdirSync(resolve(root,'assets'));
assert.ok(assets.some(name=>name.endsWith('.js')),'Application JS missing');
assert.ok(assets.some(name=>name.endsWith('.css')),'Application CSS missing');
for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)){
 assert.ok(statSync(resolve(root,match[1].slice(1))).size>0,'Missing entry asset '+match[1]);
}
const wav=readFileSync(resolve(root,'audio/sovereign-doomsday-v1.wav'));
assert.equal(wav.toString('ascii',0,4),'RIFF');
assert.equal(wav.toString('ascii',8,12),'WAVE');
assert.equal(wav.readUInt32LE(4)+8,wav.length);
assert.equal(wav.readUInt32LE(40),wav.length-44);
assert.ok((wav.length-44)/wav.readUInt32LE(28)>20,'Soundtrack duration too short');
let peak=0;
for(let i=44;i<wav.length;i+=2)peak=Math.max(peak,Math.abs(wav.readInt16LE(i)));
assert.ok(peak>1000 && peak<32767,'Soundtrack silent or clipping');
assert.ok(assets.some(name=>/^home[-.].*\.(?:webp|jpg|png)$/.test(name)),'Hero image missing');
console.log('INCURSION build integrity passed: HTML, bundles, hero image and original soundtrack.');
