/**
 * Small mutation testing: one change at a time in a file, then the tests that concern it.
 * A mutant no test notices "survives". Works on a copy of the tree, never on this one.
 *
 *   node scripts/heavy/mutate.mjs <work dir> <source file> <test path>... [--jobs=2]
 */
import { cpSync, readFileSync, writeFileSync, mkdirSync, symlinkSync, existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { resolve, join } from 'node:path';
import ts from 'typescript';

const ROOT = resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2);
const jobs = Number(args.find((a) => a.startsWith('--jobs='))?.slice(7) ?? 2);
const [work, file, ...tests] = args.filter((a) => !a.startsWith('--'));
const source = readFileSync(join(ROOT, file), 'utf8');
const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

const K = ts.SyntaxKind;
const SWAP = new Map([
  [K.EqualsEqualsEqualsToken, '!=='], [K.ExclamationEqualsEqualsToken, '==='], [K.AmpersandAmpersandToken, '||'], [K.BarBarToken, '&&'],
  [K.LessThanToken, '<='], [K.LessThanEqualsToken, '<'], [K.GreaterThanToken, '>='], [K.GreaterThanEqualsToken, '>'],
  [K.PlusToken, '-'], [K.MinusToken, '+'],
]);
const mutants = [];
const add = (node, text, label) => mutants.push({ start: node.getStart(sf), end: node.getEnd(), text, label, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1 });
const visit = (node) => {
  if (ts.isImportDeclaration(node) || ts.isTypeNode(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
  if (ts.isBinaryExpression(node)) {
    const to = SWAP.get(node.operatorToken.kind);
    if (to) add(node.operatorToken, to, `${node.operatorToken.getText(sf)} -> ${to}`);
    if (node.operatorToken.kind === K.QuestionQuestionToken) add(node, node.right.getText(sf), '?? keeps right');
  }
  if (node.kind === K.TrueKeyword) add(node, 'false', 'true -> false');
  if (node.kind === K.FalseKeyword) add(node, 'true', 'false -> true');
  if (ts.isIfStatement(node)) add(node.expression, `!(${node.expression.getText(sf)})`, 'if negated');
  if (ts.isConditionalExpression(node)) add(node.condition, `!(${node.condition.getText(sf)})`, '?: negated');
  if (ts.isExpressionStatement(node) && (ts.isBlock(node.parent) || ts.isSourceFile(node.parent))) add(node, ';', `removed: ${node.getText(sf).slice(0, 60).replace(/\s+/g, ' ')}`);
  if (ts.isNumericLiteral(node) && !ts.isPropertyAssignment(node.parent)) add(node, String(Number(node.text) + 1), `${node.text} -> +1`);
  if (ts.isPrefixUnaryExpression(node) && node.operator === K.ExclamationToken) add(node, node.operand.getText(sf), '! removed');
  if (ts.isSpreadAssignment(node)) add(node, '...{}', `spread removed: ${node.getText(sf).slice(0, 40)}`);
  ts.forEachChild(node, visit);
};
visit(sf);

function copy(i) {
  const dir = join(work, `w${i}`);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    for (const f of ['src', 'scripts', 'public', 'package.json', 'tsconfig.json', 'vite.config.ts', 'manifest.config.ts']) cpSync(join(ROOT, f), join(dir, f), { recursive: true });
    symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'), 'junction');
  }
  cpSync(join(ROOT, 'src'), join(dir, 'src'), { recursive: true });
  return dir;
}
const run = (dir) =>
  new Promise((ok) =>
    execFile(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', '--bail=1', '--maxWorkers=2', ...tests], { cwd: dir, timeout: 180_000, maxBuffer: 1 << 26 }, (err) => ok(!err)),
  );

const survivors = [];
let next = 0;
const worker = async (i) => {
  const dir = copy(i);
  if (!(await run(dir))) throw new Error('the tests fail without any mutation');
  while (next < mutants.length) {
    const m = mutants[next++];
    writeFileSync(join(dir, file), source.slice(0, m.start) + m.text + source.slice(m.end));
    if (await run(dir)) survivors.push(m);
    writeFileSync(join(dir, file), source);
  }
};
await Promise.all(Array.from({ length: jobs }, (_, i) => worker(i)));
console.log(`${file}: ${mutants.length} mutants, ${mutants.length - survivors.length} killed, ${survivors.length} survived`);
for (const m of survivors.sort((a, b) => a.line - b.line)) console.log(`  line ${m.line}: ${m.label}`);
