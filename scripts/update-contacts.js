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

  // Replace WhatsApp Links (wa.me/...)
  content = content.replace(/2347070335649/g, '2348021410492');
  content = content.replace(/2348039591971/g, '2348021410492');
  
  // Replace Tel Links and JSON-LD telephone
  content = content.replace(/\+2347070335649/g, '+2348021410492');
  content = content.replace(/\+2348039591971/g, '+2348021410492');
  
  // Replace display text formats
  content = content.replace(/07070335649/g, '0802 141 0492');
  content = content.replace(/0803 959 1971/g, '0802 141 0492');
  content = content.replace(/0707 033 5649/g, '0802 141 0492');
  content = content.replace(/08039591971/g, '08021410492');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${path.relative(directoryPath, filePath)}`);
  }
});

console.log('Update complete!');
