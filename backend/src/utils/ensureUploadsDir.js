const fs = require('fs');
const path = require('path');


function ensureUploadsDir(dir) {
const abs = path.resolve(dir);
if (!fs.existsSync(abs)) fs.mkdirSync(abs, { recursive: true });
return abs;
}
module.exports = ensureUploadsDir;