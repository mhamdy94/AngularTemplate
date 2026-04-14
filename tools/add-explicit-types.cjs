/* eslint-disable no-console */

const path = require('path');
const ts = require('typescript');
const { Project, SyntaxKind } = require('ts-morph');

const workspaceRoot = path.resolve(__dirname, '..');
const tsConfigPath = path.join(workspaceRoot, 'tsconfig.json');

function isBindingPattern(nameNode) {
  return (
    nameNode.getKind() === SyntaxKind.ObjectBindingPattern ||
    nameNode.getKind() === SyntaxKind.ArrayBindingPattern
  );
}

function containsBannedType(typeText) {
  // Keep this conservative: if we see any/unknown anywhere in the type text, skip
  // so we don't introduce banned types. We'll report these so they can be fixed manually.
  return /\bany\b|\bunknown\b/.test(typeText);
}

function main() {
  const project = new Project({
    tsConfigFilePath: tsConfigPath,
    skipAddingFilesFromTsConfig: false,
  });

  // Ensure the whole src tree is included even if tsconfig references are used.
  project.addSourceFilesAtPaths(['src/**/*.ts']);

  const checker = project.getTypeChecker();

  let touchedFiles = 0;
  let annotated = 0;
  let skippedBanned = 0;

  const files = project
    .getSourceFiles()
    .filter((sf) => !sf.getFilePath().includes('node_modules'));

  for (const sourceFile of files) {
    let fileChanged = false;

    const vars = sourceFile.getDescendantsOfKind(SyntaxKind.VariableDeclaration);

    for (const decl of vars) {
      if (decl.getTypeNode()) continue;

      const nameNode = decl.getNameNode();

      // Skip weird/unnameable cases.
      if (!nameNode) continue;

      const inferredType = checker.getTypeAtLocation(nameNode);
      let typeText = inferredType.getText(nameNode, ts.TypeFormatFlags.NoTruncation);

      // If ts-morph gives us an empty string (rare), skip.
      if (!typeText || !typeText.trim()) continue;

      // Prefer readable aliases when available.
      // This can still emit import("...") types; that's acceptable in type positions.
      typeText = inferredType.getText(nameNode, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);

      if (containsBannedType(typeText)) {
        skippedBanned += 1;
        continue;
      }

      // For destructuring, we can still type the binding pattern.
      // ts-morph supports setting type on the VariableDeclaration.
      if (isBindingPattern(nameNode) || nameNode.getKind() === SyntaxKind.Identifier) {
        decl.setType(typeText);
        annotated += 1;
        fileChanged = true;
      }
    }

    if (fileChanged) {
      sourceFile.fixUnusedIdentifiers();
      touchedFiles += 1;
    }
  }

  project.saveSync();

  console.log(
    JSON.stringify(
      {
        touchedFiles,
        annotated,
        skippedBanned,
      },
      null,
      2
    )
  );

  if (skippedBanned > 0) {
    console.log(
      'Some declarations were skipped because the inferred type included `any`/`unknown`.'
    );
    console.log('Those will require manual typing.');
  }
}

main();
