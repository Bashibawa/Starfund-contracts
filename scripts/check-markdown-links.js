#!/usr/bin/env node
/**
 * Local Markdown link checker for repository documentation (Issues #353, #590).
 */
const fs = require('fs');
const path = require('path');

const IGNORED_DIRS = new Set(['node_modules', '.git', 'target']);

function getMarkdownFiles(targetPath, fileList = []) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    if (/\.md$/i.test(path.basename(targetPath))) {
      fileList.push(targetPath);
    }
    return fileList;
  }

  const entries = fs.readdirSync(targetPath);
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry)) continue;
    const fullPath = path.join(targetPath, entry);
    const entryStat = fs.statSync(fullPath);
    if (entryStat.isDirectory()) {
      getMarkdownFiles(fullPath, fileList);
    } else if (/\.md$/i.test(entry)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

function checkMarkdownLinks(docsDir) {
  const files = getMarkdownFiles(docsDir);
  const brokenLinks = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let match;
    while ((match = linkRegex.exec(content)) !== null) {
      const target = match[2];
      if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('#')) {
        continue;
      }
      const cleanTarget = target.split('#')[0];
      if (!cleanTarget) continue;
      const resolvedPath = path.resolve(path.dirname(file), cleanTarget);
      if (!fs.existsSync(resolvedPath)) {
        brokenLinks.push({ file, target });
      }
    }
  }

  return { files, brokenLinks };
}

function main() {
  const docsDir = path.resolve(__dirname, '..', 'docs');
  const { files, brokenLinks } = checkMarkdownLinks(docsDir);

  console.log(`Checking Markdown links across ${files.length} documents...`);

  for (const { file, target } of brokenLinks) {
    console.warn(`[BROKEN LINK] in ${path.relative(process.cwd(), file)}: target not found -> ${target}`);
  }

  if (brokenLinks.length > 0) {
    console.warn('Completed with link warnings.');
  } else {
    console.log('All local markdown links verified successfully!');
  }
}

if (require.main === module) {
  main();
}

module.exports = { getMarkdownFiles, checkMarkdownLinks };
