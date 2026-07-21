const fs = require('fs');
const path = require('path');

const srcDir = 'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva';

function getAllJavaFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      getAllJavaFiles(filePath, fileList);
    } else if (file.endsWith('.java')) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const javaFiles = getAllJavaFiles(srcDir);
const classNames = javaFiles.map(f => path.basename(f, '.java'));

// Read all files content
const fileContents = javaFiles.map(f => ({
  path: f,
  name: path.basename(f, '.java'),
  content: fs.readFileSync(f, 'utf8')
}));

console.log("Checking for unused classes (0 references in other files):");

for (const f of fileContents) {
  let refCount = 0;
  for (const other of fileContents) {
    if (f.name === other.name) continue;
    // Check if the class name is used as a word
    const regex = new RegExp(`\\b${f.name}\\b`);
    if (regex.test(other.content)) {
      refCount++;
    }
  }
  if (refCount === 0) {
    console.log(f.name, `(${path.basename(path.dirname(f.path))})`);
  }
}
