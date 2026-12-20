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

function checkLinks(roots) {
  const files = [];
  for (const root of roots) {
    getMarkdownFiles(path.resolve(root), files);
  }

  let hasBrokenLinks = false;
  console.log(`Checking Markdown links across ${files.length} documents...`);

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let match;
    while ((match = linkRegex.exec(content)) !== null) {
      const target = match[2].trim();
      if (
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('#')
      ) {
        continue;
      }
      const rawCleanTarget = target.split('#')[0];
      if (!rawCleanTarget) continue;

      let cleanTarget = rawCleanTarget;
      try {
        cleanTarget = decodeURIComponent(rawCleanTarget);
      } catch {
        // Keep raw target if not valid percent-encoding
      }

      const resolvedPath = path.resolve(path.dirname(file), cleanTarget);
      if (!fs.existsSync(resolvedPath)) {
        console.error(
          `[BROKEN LINK] in ${path.relative(process.cwd(), file)}: target not found -> ${target}`
        );
        hasBrokenLinks = true;
      }
    }
  }

  if (hasBrokenLinks) {
    console.error('Markdown link check failed: broken links found.');
    return 1;
  }

  console.log('All local markdown links verified successfully!');
  return 0;
}

if (require.main === module) {
  const cliRoots = process.argv.slice(2);
  const defaultRoot = path.resolve(__dirname, '..');
  const roots = cliRoots.length > 0 ? cliRoots : [defaultRoot];
  process.exitCode = checkLinks(roots);
}

module.exports = { checkLinks, getMarkdownFiles };
