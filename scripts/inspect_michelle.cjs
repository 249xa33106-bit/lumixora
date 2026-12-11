const fs = require('fs');

// Check Michelle.glb headers / content
const buf = fs.readFileSync('public/models/Michelle.glb');
console.log('Michelle size:', buf.length);
// GLTF binary header: magic (0x46546C67), version, length
const magic = buf.readUInt32LE(0);
const version = buf.readUInt32LE(4);
const length = buf.readUInt32LE(8);
console.log('Magic:', magic.toString(16), 'Version:', version, 'Length:', length);

// Chunk 0: JSON
const chunk0Length = buf.readUInt32LE(12);
const chunk0Type = buf.readUInt32LE(16);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Length);
const gltf = JSON.parse(jsonStr);

console.log('Meshes:', gltf.meshes ? gltf.meshes.map(m => m.name) : []);
console.log('Materials:', gltf.materials ? gltf.materials.map(m => m.name) : []);
console.log('Animations:', gltf.animations ? gltf.animations.map(a => a.name) : []);
console.log('Textures count:', gltf.textures ? gltf.textures.length : 0);
console.log('Images count:', gltf.images ? gltf.images.length : 0);
