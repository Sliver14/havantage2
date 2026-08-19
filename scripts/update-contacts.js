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

  // Ensure WhatsApp links use the correct WhatsApp number
  content = content.replace(/wa\.me\/2347070335649/g, 'wa.me/2348021410492');
  content = content.replace(/wa\.me\/2348039591971/g, 'wa.me/2348021410492');
  
  // Ensure Tel Links point to the contact phone number
  content = content.replace(/href="tel:\+2348021410492"/g, 'href="tel:+2347070335649"');
  content = content.replace(/href="tel:\+2348039591971"/g, 'href="tel:+2347070335649"');
  
  // Ensure footer contact displays the correct phone number
  content = content.replace(/href="tel:\+2347070335649">0802 141 0492<\/a>/g, 'href="tel:+2347070335649">0707 033 5649</a>');
  content = content.replace(/<span>0802 141 0492<\/span>/g, '<span>0707 033 5649</span>');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${path.relative(directoryPath, filePath)}`);
  }
});

console.log('Update complete!');
