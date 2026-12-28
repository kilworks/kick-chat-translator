/**
 * Every check of behaviors.heavy.ts must have been seen red: each sabotage below breaks one thing in
 * the sources, the checks run, the file is put back. Lists the checks no sabotage turned red.
 *
 *   node scripts/heavy/reading/witness.mjs
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const C = 'src/content/';
const WITNESS = `${tmpdir()}/kt-witness-${process.pid}.json`;
// [name, file, search, replacement]. A search this site's file does not hold is skipped.
const SABOTAGE = [
  // [name, file, search, replacement, [search, replacement, file?]?]
  ['no first scan', C + 'observer.ts', 'for (const row of findAllRows(container)) {\n      this.process(row);', 'for (const row of [] as Element[]) {\n      this.process(row);'],
  ['added rows ignored', C + 'observer.ts', 'if (matchesMessageRow(node)) {', 'if (false) {'],
  ['added rows ignored (twitch)', C + 'observer.ts', 'if (matchesMessageRow(node)) candidates.add(node);', 'if (false) candidates.add(node);'],
  ['no upward look', C + 'observer.ts', 'if (row) candidates.add(row);\n      }', 'if (false) candidates.add(row!);\n      }'],
  ['never attach again', C + 'observer.ts', 'this.pollHandle = setTimeout(() => this.tryAttach(), delay);', 'void delay;'],
  ['list removal not seen', C + 'observer.ts', 'if (!document.contains(container)) {', 'if (false) {'],
  ['hidden list not left', C + 'observer.ts', 'if (isShown(container)) return;', 'return;'],
  ['no mark check', C + 'observer.ts', 'if (row.getAttribute(PROCESSED_MARK) === mark) {', 'if (false) {'],
  ['no mark check (twitch)', C + 'observer.ts', 'if (prev === mark) {', 'if (false) {'],
  ['old translation left on a reused row', C + 'index.ts', 'removeAllArtifacts(msg.injectionTarget);\n    // Les lignes', '// Les lignes'],
  ['inject stacks', C + 'injector.ts', "): void {\n  removeAllArtifacts(targetEl);\n  // An unknown", "): void {\n  // An unknown"],
  ['dedup off', C + 'pipeline.ts', "if (dedupKey && !isReplayRow(meta.rowElement)) {", 'if (false) {'],
  ['dedup on everything', C + 'pipeline.ts', 'const dedupKey = meta.username.toLowerCase();', "const dedupKey = 'same';"],
  ['dedup off screen', C + 'pipeline.ts', 'last?.isConnected && !later', 'last && !later'],
  ['replay deduped', C + 'pipeline.ts', 'if (dedupKey && !isReplayRow(meta.rowElement)) {', 'if (dedupKey) {'],
  ['recycled row not seen', C + 'pipeline.ts', 'return !msg.rowElement.isConnected || extractMessageText(msg.rowElement) !== msg.text || isDeletedRow(msg.rowElement);', 'return false;'],
  ['no rescue', C + 'pipeline.ts', 'const rescued = this.findRowWithText(msg.text);', 'const rescued = undefined as ReturnType<TranslationPipeline["findRowWithText"]>;'],
  ['deleted text kept (kick)', C + 'observer.ts', 'if (row.hasAttribute(PROCESSED_MARK)) {\n        removeAllArtifacts(target);', 'if (false) {\n        removeAllArtifacts(target);'],
  ['deleted text kept (twitch)', C + 'observer.ts', 'removeAllArtifacts(target);\n      row.setAttribute(PROCESSED_MARK, `${INSTANCE}:deleted`);', 'row.setAttribute(PROCESSED_MARK, `${INSTANCE}:deleted`);'],
  ['nothing kept', C + 'kept.ts', 'target.insertBefore(block(row, line, \'here\'), firstKept(target));', ''],
  ['kept always', C + 'kept.ts', 'this.on = on;\n    if (on) return;', 'this.on = true;\n    if (on) return;'],
  ['kept block stays on a new message', C + 'kept.ts', "clear(target, 'here');\n    // A row not known", '// A row not known'],
  ['sweep does nothing', C + 'index.ts', "retryUntranslated(list, 'scroll-stop');", 'void list;'],
  ['sweep asks everything', C + 'index.ts', 'if (row.querySelector(HANDLED_SELECTOR)) continue;\n      // Still', 'row.removeAttribute("data-kt-id"); retried++; continue;\n      // Still'],
  ['sweep asks waiting lines', C + 'index.ts', 'if (isAsking(row)) continue;', ''],
  ['tab return reads nothing', C + 'index.ts', 'if ((stopped && vueLocale().enabled) || retried > 0) {', 'if (false) {'],
  ['hidden tab always paused', C + 'index.ts', '}, () => !settings.pauseWhenHidden, kept,', '}, () => false, kept,'],
  ['hidden gate always', C + 'pipeline.ts', 'if (this.settings.pauseWhenHidden && typeof', 'if (typeof'],
  ['route never changes', C + 'index.ts', 'if (location.pathname === dernierChemin) return;\n    dernierChemin', 'return;\n    dernierChemin'],
  ['channel name stale', C + 'index.ts', "channel: currentSlug ?? '',", "channel: 'x',"],
  ['settings not applied to rows', C + 'index.ts', 'log.debug(`display settings changed: re-running ${rows.length} rows`);', 'return;'],
  ['rerun keeps the drawn translation', C + 'index.ts', 'removeAllArtifacts(pickInjectionTarget(row));\n      row.removeAttribute(\'data-kt-id\');\n    }\n    log.debug', "row.removeAttribute('data-kt-id');\n    }\n    log.debug"],
  ['off ignored', C + 'index.ts', 'if (vue.enabled) {\n      observer.reset();', 'if (true) {\n      observer.reset();'],
  ['on does not attach', C + 'index.ts', 'if (vue.enabled && !wasEnabled) attachForRoute(true);', ''],
  ['loading never drawn', C + 'pipeline.ts', 'if (asking === this.asking && !this.rowRecycled(msg)) showLoading', 'if (false) showLoading'],
  ['loading never removed', C + 'pipeline.ts', 'clearTimeout(loading);', ''],
  ['failure silent', C + 'pipeline.ts', 'if (this.leaveRecycled(msg)) return;\n    showError', 'return;\n    showError'],
  ['saturated keeps a mark', C + 'pipeline.ts', "this.maybeToast(localised('toastAllDown', 'Every translation provider is down. Retrying shortly.'));\n        this.clearRow(msg);", "this.showFailure(msg, real);"],
  ['author unknown (kick)', C + 'selectors.ts', "const btn = row.querySelector('button[title]');", "const btn = row.querySelector('p, span');"],
  ['author unknown (twitch)', C + 'selectors.ts', 'for (const attr of USERNAME_ATTRS) {', "return (row.textContent ?? '').includes('pedro') ? 'pedro' : undefined;\n  for (const attr of USERNAME_ATTRS) {"],
  ['whole row read (kick)', C + 'selectors.ts', "s.classList.contains('font-bold'),\n  );", "s.classList.contains('font-bold'),\n  );\n  if (row) return asRead(row.textContent ?? '');"],
  ['whole row read (twitch)', C + 'selectors.ts', 'return asRead(parts.map', "if (row) return asRead(row.textContent ?? '');\n  return asRead(parts.map"],
  ['emote glued (kick)', C + 'selectors.ts', "n.nodeType === Node.ELEMENT_NODE ? ' ' : ''", "n.nodeType === Node.ELEMENT_NODE ? '' : ''"],
  ['emote glued (twitch)', C + 'selectors.ts', "parts.map((e) => e.textContent ?? '').join(' ')", "parts.map((e) => (e.textContent ?? '').trim()).join('')"],
  ['emote names not read', C + 'pipeline.ts', 'return row !== undefined && this.settings.blockedKeywords.length > 0 &&', 'return false &&'],
  ['links as words', C + 'emoteParser.ts', 'for (const match of linksIn(content)) {', 'for (const match of [] as RegExpMatchArray[]) {'],
  ['mentions dropped', C + 'emoteParser.ts', 'if (!mentions.has(t.user)) mentions.set(t.user, as);', ''],
  ['blocked never comes back', C + 'pipeline.ts', "(row as HTMLElement).style.display = hidden ? 'none' : '';", "if (hidden) (row as HTMLElement).style.display = 'none';"],
  ['unblocking reads nothing', C + 'index.ts', "retryUntranslated(document, 'filters changed');", ''],
  ['bar not mounted', C + 'index.ts', 'if (!settings.showFloatingBar) return;', 'return;'],
  ['text never read', C + 'observer.ts', 'const text = extractMessageText(row);', "const text = '';"],
  ['wordless sent', C + 'observer.ts', 'if (!text) {', 'if (false) {'],
  ['late answer drawn anyway', C + 'pipeline.ts', 'if (this.rowRecycled(msg)) {\n      this.translateDeleted', 'if (false) {\n      this.translateDeleted'],
  ['a separator read as a message (kick)', C + 'selectors.ts', "'span.whitespace-pre-line')));", "'span.whitespace-pre-line, div.font-semibold')));"],
  ['a separator read as a message (twitch)', C + 'platform/twitch.ts', "'.vod-message',\n].join", "'.vod-message',\n  '.chat-line__status',\n].join", ["'.link-fragment',\n].join", "'.link-fragment',\n  '.chat-line__status span',\n].join"]],
  ['late answer on a deleted line (twitch)', C + 'pipeline.ts', 'return !msg.rowElement.isConnected || extractMessageText(msg.rowElement) !== msg.text || isDeletedRow(msg.rowElement);', 'return false;', ['removeAllArtifacts(target);\n      row.setAttribute(PROCESSED_MARK, `${INSTANCE}:deleted`);', 'row.setAttribute(PROCESSED_MARK, `${INSTANCE}:deleted`);', C + 'observer.ts']],
  ['scroll redraws every line', C + 'index.ts', "retryUntranslated(list, 'scroll-stop');", 'void list; retranslateHandledRows();'],
  ['blocked words searched in the whole row', C + 'pipeline.ts', 'if (hasBlockedKeyword(text, this.settings) ||', 'if (hasBlockedKeyword(row?.textContent ?? text, this.settings) ||'],
  ['badges taken for emotes (kick)', C + 'selectors.ts', "const EMOTE_SELECTOR = ':is(span.font-normal, span.whitespace-pre-line, .seventv-emote-box) img[alt]';", "const EMOTE_SELECTOR = 'img[alt]';"],
  ['badges taken for emotes (twitch)', C + 'platform/twitch.ts', "'.video-chat__message img[alt]',", "'.video-chat__message img[alt]',\n  'img[alt]',"],
  ['kept from the start', C + 'kept.ts', 'private on = false;', 'private on = true;'],
  ['kept whatever the setting says', C + 'index.ts', 'kept.setEnabled(settings.keepDeleted);', 'kept.setEnabled(true);'],
  ['off keeps the old translation (kick)', C + 'index.ts', 'if (holdsMarkedMessage(row)) return;\n    const target', 'return;\n    const target'],
  ['off keeps the old translation (twitch)', C + 'index.ts', 'if (!isDeletedRow(row) && holdsMarkedMessage(row)) return watchDeletionOf(row, offWatch);', 'return;'],
];


const run = () => {
  // A run that died leaves no report: the last one must not be read in its place.
  rmSync(WITNESS, { force: true });
  try {
    // A sabotage can loop for ever: the whole process group goes, workers included.
    execSync('timeout -s KILL 150 npx vitest run --config scripts/heavy/vitest.config.ts heavy/reading/behaviors --reporter=json --outputFile=' + WITNESS, { stdio: 'ignore', timeout: 200_000 });
  } catch {
    /* red checks exit 1 */
  }
  if (!existsSync(WITNESS)) throw new Error('the run of the checks left no report');
  return JSON.parse(readFileSync(WITNESS, 'utf8')).testResults[0].assertionResults;
};

const red = new Map();
const clean = run();
const only = process.env.WITNESS_ONLY?.split(',');
for (const [name, file, search, replacement, also] of SABOTAGE) {
  if (only && !only.some((o) => name.startsWith(o))) continue;
  if (!existsSync(file)) continue;
  const src = readFileSync(file, 'utf8');
  if (!src.includes(search)) continue;
  const broken = src.replace(search, () => replacement);
  const [second, by, elsewhere = file] = also ?? [];
  const other = elsewhere === file ? '' : readFileSync(elsewhere, 'utf8');
  if (!also) writeFileSync(file, broken);
  else if (elsewhere === file) writeFileSync(file, broken.replace(second, () => by));
  else {
    writeFileSync(file, broken);
    writeFileSync(elsewhere, other.replace(second, () => by));
  }
  try {
    let failed = [];
    try {
      failed = run().filter((t) => t.status === 'failed');
      console.log(`${failed.length}\t${name}`);
      if (only) for (const t of failed) console.log(`\t${t.title.slice(0, 3)}`);
    } catch {
      console.log(`did not finish\t${name}`);
    }
    for (const t of failed) if (!red.has(t.title)) red.set(t.title, name);
  } finally {
    writeFileSync(file, src);
    if (other) writeFileSync(elsewhere, other);
  }
}
const never = clean.filter((t) => !red.has(t.title)).map((t) => t.title);
console.log(`checks: ${clean.length}, seen red: ${clean.length - never.length}, never red: ${never.length}`);
for (const t of never) console.log('  never red:', t);
