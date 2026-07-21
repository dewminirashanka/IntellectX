const fs = require('fs');
const path = require('path');

const dir = 'd:/university/03 year/sem 01/AD/viva/angular/viva/src/app';

function replaceLogoSize(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      replaceLogoSize(fullPath);
    } else if (file.endsWith('.html') || file.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('width: 32px; height: 32px;')) {
        content = content.replace(/width: 32px; height: 32px;/g, 'width: 48px; height: 48px;');
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated size in', fullPath);
      }
    }
  }
}

replaceLogoSize(dir);
console.log('Done.');
