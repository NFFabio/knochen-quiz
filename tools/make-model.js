// Verpackt skeleton.glb als model.js, damit das Spiel auch per Doppelklick (file://) läuft.
const fs = require('fs');
const b64 = fs.readFileSync(__dirname + '/../skeleton.glb').toString('base64');
fs.writeFileSync(__dirname + '/../model.js',
  '/* skeleton.glb als Base64 – Lizenz: CC BY-SA 4.0, siehe LICENSE-MODEL.txt */\nwindow.SKELETON_GLB="' + b64 + '";\n');
