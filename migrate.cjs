const fs = require('fs');
const path = require('path');

const componentsDir = 'f:/venbaChanges/src/Components';
if (!fs.existsSync(componentsDir)) process.exit(0);

const files = Object.entries({
    ...fs.readdirSync(componentsDir).filter(f => f.endsWith('.jsx')).reduce((acc, f) => ({ ...acc, [path.join(componentsDir, f)]: true }), {}),
    ['f:/venbaChanges/src/App.jsx']: true
}).map(([p]) => p);

files.forEach(filePath => {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Replace component imports: import ImgName from '../assets/filename.ext';
    // and App.jsx imports: import ImgName from './assets/filename.ext';
    content = content.replace(/import\s+([a-zA-Z0-9_]+)\s+from\s+['"]\.\.?\/assets\/([^'"]+)['"];?/g, "const $1 = '/assets/$2';");

    // Replace direct src references: src="/filename.ext" => src="/assets/filename.ext"
    // excluding the ones that are already /assets/
    content = content.replace(/src=["']\/(?!assets\/)([^"']+\.(?:png|jpg|jpeg|mp4|webm|svg|gif|webp))["']/ig, 'src="/assets/$1"');

    // Replace background image inline styles: backgroundImage: 'url("/filename.ext")'
    content = content.replace(/url\(["']?\/(?!assets\/)([^"')]+\.(?:png|jpg|jpeg|mp4|webm|svg|gif|webp))["']?\)/ig, 'url("/assets/$1")');

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Updated', path.basename(filePath));
    }
});
