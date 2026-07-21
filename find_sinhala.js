const fs = require('fs');
const path = require('path');

const SINHALA_REGEX = /[\u0D80-\u0DFF]/;

function walk(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            if (!filePath.includes('node_modules') && !filePath.includes('.git') && !filePath.includes('target') && !filePath.includes('dist')) {
                walk(filePath, fileList);
            }
        } else {
            if (filePath.endsWith('.ts') || filePath.endsWith('.html') || filePath.endsWith('.java') || filePath.endsWith('.properties')) {
                try {
                    const content = fs.readFileSync(filePath, 'utf-8');
                    if (SINHALA_REGEX.test(content)) {
                        fileList.push(filePath);
                    }
                } catch (e) {
                    // skip
                }
            }
        }
    }
    return fileList;
}

const angularDir = path.resolve('d:/university/03 year/sem 01/AD/viva/angular/viva/src');
const springDir = path.resolve('d:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src');

const allFiles = [...walk(angularDir), ...walk(springDir)];

fs.writeFileSync(path.resolve('sinhala_files.txt'), allFiles.join('\n'));
console.log(`Found ${allFiles.length} files with Sinhala text.`);
