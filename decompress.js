const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const buildDir = path.join(__dirname, 'Build');
const filesToDecompress = [
  { in: 'Roll a Ball Web.data.br', out: 'Roll a Ball Web.data' },
  { in: 'Roll a Ball Web.framework.js.br', out: 'Roll a Ball Web.framework.js' },
  { in: 'Roll a Ball Web.wasm.br', out: 'Roll a Ball Web.wasm' }
];

filesToDecompress.forEach(file => {
  const inPath = path.join(buildDir, file.in);
  const outPath = path.join(buildDir, file.out);
  if (fs.existsSync(inPath)) {
    console.log(`Decompressing ${file.in} -> ${file.out}...`);
    const compressed = fs.readFileSync(inPath);
    const decompressed = zlib.brotliDecompressSync(compressed);
    fs.writeFileSync(outPath, decompressed);
    console.log(`Done! Size: ${decompressed.length} bytes.`);
  }
});
