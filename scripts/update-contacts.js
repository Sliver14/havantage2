const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, '..');

// Find all HTML and JSON files in the directory
function getFiles(dir, files = []) {
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const name = path.join(dir, file);
    if (fs.statSync(name).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git') {
        getFiles(name, files);
      }
    } else {
      if (file.endsWith('.html') || file.endsWith('.json')) {
        files.push(name);
      }
    }
  }
  return files;
}

const files = getFiles(directoryPath);

console.log(`Found ${files.length} files to scan.`);

files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Replace WhatsApp Link
  content = content.replace(/2347070335649/g, '2348039591971');
  
  // Replace Tel Link and JSON-LD telephone
  content = content.replace(/\+2347070335649/g, '+2348039591971');
  
  // Replace display text (07070335649) with clean formatted number
  content = content.replace(/07070335649/g, '0803 959 1971');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${path.relative(directoryPath, filePath)}`);
  }
});

console.log('Update complete!');
