const fs = require('fs');
const path = require('path');

const componentsDir = 'f:/venbaChanges/src/Components';
if (!fs.existsSync(componentsDir)) process.exit(0);

const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.jsx')).map(f => path.join(componentsDir, f));

files.forEach(filePath => {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Replace any string literal like "/filename.png" with "/assets/filename.png"
    const regex = /["']\/(?!assets\/)([^"']+\.(?:png|jpg|jpeg|mp4|webm|svg|gif|webp))["']/ig;
    content = content.replace(regex, '"/assets/$1"');

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Updated', path.basename(filePath));
    }
});
