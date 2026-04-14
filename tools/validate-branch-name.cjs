const { execSync } = require('node:child_process');

function getBranch() {
  try {
    const raw = execSync('git rev-parse --abbrev-ref HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
      encoding: 'utf8',
    }).trim();
    return raw.replace(/^refs\/heads\//, '');
  } catch {
    return '';
  }
}

const branch = getBranch();

if (!branch || branch === 'HEAD') process.exit(0);

const allowedDirect = new Set(['development']);
if (allowedDirect.has(branch)) process.exit(0);

const pattern =
  /^(feature|feat|fix|bugfix|hotfix|chore|refactor|test|docs|release)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

if (!pattern.test(branch)) {
  console.error('\n❌ Invalid branch name:', branch);
  console.error(
    [
      '✅ Allowed examples:',
      '   feature/my-task',
      '   fix/login-bug',
      '   chore/update-deps',
      '',
      'Rules:',
      ' - lowercase only',
      ' - prefix/type then "/" then slug',
      ' - slug uses letters/numbers and "-" فقط',
      '',
    ].join('\n')
  );
  process.exit(1);
}

process.exit(0);
