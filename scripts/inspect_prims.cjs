const fs = require('fs');

const buf = fs.readFileSync('public/models/LuminaFemale.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Length);
const gltf = JSON.parse(jsonStr);

console.log('Meshes detail:');
gltf.meshes.forEach((m, idx) => {
  console.log(`Mesh ${idx}:`, m.name);
  m.primitives.forEach((p, pIdx) => {
    console.log(`  Prim ${pIdx}: material =`, gltf.materials[p.material]?.name, 'attributes =', Object.keys(p.attributes));
  });
});

console.log('\nMaterials detail:');
gltf.materials.forEach((mat, idx) => {
  console.log(`Material ${idx}:`, mat.name, JSON.stringify(mat.pbrMetallicRoughness));
});
