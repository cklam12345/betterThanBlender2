import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const base = new URL('../output/', import.meta.url);
const validation = await readFile(new URL('validation.txt',base),'utf8');
const parts = validation.split('\n').filter(line=>line.startsWith('- '));
assert.equal(parts.length,57);
assert(parts.every(line=>line.includes('WT=ok NM=0 B=0')));
const glb = await readFile(new URL('robot.glb',base));
assert.equal(glb.toString('ascii',0,4),'glTF');
assert.equal(glb.readUInt32LE(4),2);
assert.equal(glb.readUInt32LE(8),glb.length);
const scene = JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
const nodes = scene.nodes.filter(node=>node.mesh !== undefined);
assert.equal(nodes.length,57);
assert.equal(new Set(nodes.map(node=>node.name)).size,57);
assert(scene.materials.length >= 6);
for (const name of ['robot.png','robot-views.png']) {
  const png = await readFile(new URL(name,base));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert(png.readUInt32BE(16)>=1200);
}
console.log('Verified: 57 watertight parts, 57 named GLB mesh nodes, materials, GLB container and PNG outputs.');
