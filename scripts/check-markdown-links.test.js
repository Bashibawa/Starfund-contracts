const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const CHECKER_PATH = path.resolve(__dirname, 'check-markdown-links.js');

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'md-link-check-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('exits 0 when all relative links resolve, including uppercase .MD files', () => {
  withTempDir((dir) => {
    fs.writeFileSync(path.join(dir, 'README.md'), '[Guide](GUIDE.MD)\n');
    fs.writeFileSync(path.join(dir, 'GUIDE.MD'), '[Back](README.md#top)\n');

    const res = spawnSync(process.execPath, [CHECKER_PATH, dir], { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /across 2 documents/);
  });
});

test('exits 1 when a broken link exists in a .md or uppercase .MD file', () => {
  withTempDir((dir) => {
    fs.writeFileSync(path.join(dir, 'DOC.MD'), '[Missing](does-not-exist.md)\n');

    const res = spawnSync(process.execPath, [CHECKER_PATH, dir], { encoding: 'utf8' });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /\[BROKEN LINK\].*DOC\.MD.*does-not-exist\.md/);
  });
});
