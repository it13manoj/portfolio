import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

function run(cmd, cwd = rootDir) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit' });
}

// 1. Ensure Vite production build succeeds
run('npm run build', rootDir);

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('dist/index.html missing after vite build');
}

// 2. Stage clean build-only files in a temporary worktree for the `dev` branch
const tmpWorktree = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-dev-build-'));

try {
  // Check if local 'dev' branch exists
  let devExists = true;
  try {
    execSync('git show-ref --verify --quiet refs/heads/dev', { cwd: rootDir });
  } catch {
    devExists = false;
  }

  if (devExists) {
    run(`git worktree add "${tmpWorktree}" dev`, rootDir);
  } else {
    run(`git worktree add --orphan dev "${tmpWorktree}"`, rootDir);
  }

  // Remove old tracked files inside tmpWorktree (preserve .git file)
  for (const entry of fs.readdirSync(tmpWorktree)) {
    if (entry === '.git') continue;
    fs.rmSync(path.join(tmpWorktree, entry), { recursive: true, force: true });
  }

  // Copy dist/ contents to tmpWorktree root
  fs.cpSync(distDir, tmpWorktree, { recursive: true });

  // Ensure .nojekyll exists for GitHub Pages
  fs.writeFileSync(path.join(tmpWorktree, '.nojekyll'), '', 'utf8');

  run('git add -A', tmpWorktree);
  const status = execSync('git status --porcelain', { cwd: tmpWorktree }).toString().trim();
  if (!status) {
    console.log('No build changes to commit on dev branch.');
  } else {
    run('git commit -m "Deploy production build to dev"', tmpWorktree);
    console.log('Committed build-only files to dev branch.');
  }
} finally {
  try {
    execSync(`git worktree remove --force "${tmpWorktree}"`, { cwd: rootDir, stdio: 'ignore' });
  } catch {
    // ignore cleanup warning
  }
  fs.rmSync(tmpWorktree, { recursive: true, force: true });
}

console.log('\nBuild-only dev branch updated cleanly. Run "git push origin dev" and "git push -u origin source" to publish.');
