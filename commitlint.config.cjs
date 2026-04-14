module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'chore',
        'ci',
        'build',
        'revert'
      ]
    ],
    'scope-enum': [
      1,
      'always',
      [
        'tenant',
        'entity',
        'user',
        'contract',
        'balance',
        'sender',
        'queue',
        'ticket',
        'operator',
        'report',
        'portal',
        'template',
        'contact',
        'api',
        'domain',
        'infra',
        'auth',
        'ui',
        'mobile',
        'config',
        'deps',
        'security',
        'i18n',
        'docs',
        'test',
        'release'
      ]
    ],
    'scope-empty': [1, 'never'],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'subject-max-length': [2, 'always', 72],
    'header-max-length': [2, 'always', 100],
    'body-leading-blank': [2, 'always'],
    'body-max-line-length': [2, 'always', 100],
    'footer-leading-blank': [2, 'always'],
    'footer-max-line-length': [2, 'always', 100]
  }
};
