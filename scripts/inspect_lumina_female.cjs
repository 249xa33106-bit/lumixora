const fs = require('fs');

const buf = fs.readFileSync('public/models/LuminaFemale.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Length);
const gltf = JSON.parse(jsonStr);

console.log('Meshes:', gltf.meshes.map(m => m.name));
console.log('Materials:', gltf.materials ? gltf.materials.map(m => m.name) : []);
console.log('Textures:', gltf.textures ? gltf.textures.length : 0);
console.log('Images:', gltf.images ? gltf.images.map(img => img.name || img.uri) : []);
console.log('Nodes count:', gltf.nodes.length);
