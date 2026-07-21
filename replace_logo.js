const fs = require('fs');
const path = require('path');

const dir = 'd:/university/03 year/sem 01/AD/viva/angular/viva/src/app';
const imgTag = '<img src="assets/logo.png" alt="Logo" class="logo-image" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; margin-right: 8px;">';

function replaceLogo(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      replaceLogo(fullPath);
    } else if (file.endsWith('.html')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('🧑‍💻')) {
        content = content.replace(/🧑‍💻/g, imgTag);
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated', fullPath);
      }
    }
  }
}

replaceLogo(dir);
console.log('Done.');
