import { readdirSync, renameSync, statSync } from 'fs';
import { join, extname } from 'path';

const distDir = 'dist-electron';

function renameJsToCjs(dir) {
    const entries = readdirSync(dir);

    for (const entry of entries) {
        const fullPath = join(dir, entry);
        const stat = statSync(fullPath);

        if (stat.isDirectory()) {
            renameJsToCjs(fullPath);
        } else if (extname(entry) === '.js') {
            const newPath = fullPath.replace(/\.js$/, '.cjs');
            renameSync(fullPath, newPath);
            console.log(`Renamed: ${entry} -> ${entry.replace('.js', '.cjs')}`);
        } else if (extname(entry) === '.map') {
            // Also rename source maps
            const newPath = fullPath.replace(/\.js\.map$/, '.cjs.map');
            if (fullPath.endsWith('.js.map')) {
                renameSync(fullPath, newPath);
            }
        }
    }
}

// Also update imports in the .cjs files to reference .cjs instead of .js
import { readFileSync, writeFileSync } from 'fs';

function fixImports(dir) {
    const entries = readdirSync(dir);

    for (const entry of entries) {
        const fullPath = join(dir, entry);
        const stat = statSync(fullPath);

        if (stat.isDirectory()) {
            fixImports(fullPath);
        } else if (extname(entry) === '.cjs') {
            let content = readFileSync(fullPath, 'utf-8');
            // Fix require statements to use .cjs extension
            content = content.replace(/require\("\.\/([^"]+)\.js"\)/g, 'require("./$1.cjs")');
            content = content.replace(/require\("\.\.\/([^"]+)\.js"\)/g, 'require("../$1.cjs")');
            writeFileSync(fullPath, content, 'utf-8');
        }
    }
}

console.log('Renaming .js to .cjs...');
renameJsToCjs(distDir);
console.log('Fixing imports...');
fixImports(distDir);
console.log('Done!');
