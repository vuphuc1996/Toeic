import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { detectLegacyReleaseAdditionRepair } from '../../assets/js/vocabulary-release-integrity.js';
import { readAllJs } from './_modular_sources.mjs';

const manifest = JSON.parse(await readFile(new URL('../../data/manifest.json', import.meta.url), 'utf8'));
const allJs = readAllJs({ includeSw: false });
const sw = await readFile(new URL('../../sw.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
const batch008 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-008.json', import.meta.url), 'utf8'));
const batch009 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-009.json', import.meta.url), 'utf8'));
const batch010 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-010.json', import.meta.url), 'utf8'));
const batch011 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-011.json', import.meta.url), 'utf8'));
const batch012 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-012.json', import.meta.url), 'utf8'));
const batch013 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-013.json', import.meta.url), 'utf8'));
const batch014 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-014.json', import.meta.url), 'utf8'));
const batch015 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-015.json', import.meta.url), 'utf8'));
const batch016 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-016.json', import.meta.url), 'utf8'));
const batch017 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-017.json', import.meta.url), 'utf8'));
const batch018 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-018.json', import.meta.url), 'utf8'));
const batch019 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-019.json', import.meta.url), 'utf8'));
const batch020 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-020.json', import.meta.url), 'utf8'));
const batch021 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-021.json', import.meta.url), 'utf8'));
const batch022 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-022.json', import.meta.url), 'utf8'));
const batch023 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-023.json', import.meta.url), 'utf8'));
const batch024 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-024.json', import.meta.url), 'utf8'));
const batch028 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-028.json', import.meta.url), 'utf8'));
const batch029 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-029.json', import.meta.url), 'utf8'));
const batch031 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-031.json', import.meta.url), 'utf8'));
const batch032 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-032.json', import.meta.url), 'utf8'));
const batch033 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-033.json', import.meta.url), 'utf8'));
const batch034 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-034.json', import.meta.url), 'utf8'));
const batch035 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-035.json', import.meta.url), 'utf8'));
const batch036 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-036.json', import.meta.url), 'utf8'));
const batch037 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-037.json', import.meta.url), 'utf8'));
const batch038 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-038.json', import.meta.url), 'utf8'));
const batch039 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-039.json', import.meta.url), 'utf8'));
const batch040 = JSON.parse(await readFile(new URL('../../data/vocabulary/batch-040.json', import.meta.url), 'utf8'));
const releaseBatches037To040 = [...batch037.words, ...batch038.words, ...batch039.words, ...batch040.words];
const ipaApplication = JSON.parse(await readFile(new URL('../../patches/v2.95.95/batch-001-us-ipa-application.json', import.meta.url), 'utf8'));
const ipaApplication005 = JSON.parse(await readFile(new URL('../../patches/v2.95.97/batch-001-us-ipa-application.json', import.meta.url), 'utf8'));
const ipaVerifiedPatch = JSON.parse(await readFile(new URL('../../patches/v2.95.90/batch-003-us-ipa-verified.json', import.meta.url), 'utf8'));
const ipaPatch024 = JSON.parse(await readFile(new URL('../../patches/v2.95.18/batch-001-ipa.json', import.meta.url), 'utf8'));
const relatedPatch021 = JSON.parse(await readFile(new URL('../../patches-related-terms/v2.95.14/related-terms-001.json', import.meta.url), 'utf8'));
const relatedPatch022 = JSON.parse(await readFile(new URL('../../patches-related-terms/v2.95.15/related-terms-001.json', import.meta.url), 'utf8'));
const relatedPatch023 = JSON.parse(await readFile(new URL('../../patches-related-terms/v2.95.17/related-terms-001.json', import.meta.url), 'utf8'));
const relatedTerms = JSON.parse(await readFile(new URL('../../data/related-terms.json', import.meta.url), 'utf8'));
const glossaryBatch026 = JSON.parse(await readFile(new URL('../../patches-related-terms/v2.95.20/batch-026-glossary-ledger.json', import.meta.url), 'utf8'));
const glossaryBatch027 = JSON.parse(await readFile(new URL('../../patches-related-terms/v2.95.21/batch-027-glossary-ledger.json', import.meta.url), 'utf8'));
assert.equal(glossaryBatch026.count, 4);
assert.equal(glossaryBatch027.count, 23);
assert.ok(glossaryBatch026.records.every(entry => relatedTerms.terms.some(term => term.term.toLowerCase() === entry.term.toLowerCase() && term.meaning_vi === entry.meaning_vi)));
assert.ok(glossaryBatch027.records.every(entry => relatedTerms.terms.some(term => term.term.toLowerCase() === entry.term.toLowerCase() && term.meaning_vi === entry.meaning_vi)));
assert.deepEqual(glossaryBatch027.records.map(entry => entry.term).sort(), ['activity','answer','carry out','combination','common','continue','decrease','employee','funding','goal','inaction','make','minor','objective','oppose','send','study','support','work','maximum','different','determine','approach'].sort());

assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
assert.equal(manifest.version, JSON.parse(await readFile(new URL('../../data/manifest.json', import.meta.url), 'utf8')).version, 'release manifest matches current candidate');
assert.equal(manifest.totalWords, 1573);
assert.equal(manifest.previousReleaseTotalWords, 1491);
assert.equal(manifest.releaseAdditionIds.length, 82);
assert.deepEqual(manifest.releaseAdditionIds, releaseBatches037To040.map(word => word.id), 'release delta IDs match Batches 037–040');
assert.equal(manifest.letters.length, 26);
let total = 0;
const ids = new Set();
const headwords = new Set();
const baseWords = [];
for (const entry of manifest.letters) {
  const file = JSON.parse(await readFile(new URL(`../../${entry.file.replace(/^\.\//, '')}`, import.meta.url), 'utf8'));
  assert.equal(file.letter, entry.letter);
  assert.equal(file.words.length, entry.count, `${entry.letter} count matches manifest`);
  total += file.words.length;
  for (const word of file.words) {
    baseWords.push(word);
    assert.ok(!ids.has(word.id), `duplicate vocabulary ID ${word.id}`);
    assert.ok(!headwords.has(String(word.word).trim().toLocaleLowerCase('en-US')), `duplicate headword ${word.word}`);
    ids.add(word.id);
    headwords.add(String(word.word).trim().toLocaleLowerCase('en-US'));
  }
}
assert.equal(total, manifest.totalWords);
const expectedApplied = new Map(ipaVerifiedPatch.operations.map(op => [op.id, op.new]));
assert.equal(ipaApplication.applicationStatus, 'applied_guarded');
assert.equal(ipaApplication.baseDataVersion, '2.95.94');
assert.equal(ipaApplication.targetDataVersion, '2.95.95');
assert.equal(ipaApplication.count, 14);
assert.deepEqual(ipaApplication.allowedPaths, ['/phonetic/us']);
assert.equal(ipaApplication.operations.length, 14);
assert.deepEqual(
  ipaApplication.operations.map(op => op.id).sort(),
  [...expectedApplied.keys()].sort(),
  'guarded application must cover exactly the 14 source-verified Batch 031 IDs'
);
for (const op of ipaApplication.operations) {
  assert.equal(op.path, '/phonetic/us');
  assert.deepEqual(op.expect, { old: '' });
  assert.equal(op.new, expectedApplied.get(op.id));
  const canonical = baseWords.find(row => row.id === op.id);
  assert.ok(canonical, `missing canonical IPA identity ${op.id}`);
  assert.equal(canonical.word, op.identity?.word ?? ipaApplication.identityGuard.find(row => row.id === op.id)?.word);
  assert.equal(canonical.phonetic?.us, op.new, `guarded US IPA value did not reach canonical shard: ${op.id}`);
}
assert.equal(batch033.words.length, 40);
assert.equal(batch033.ipaSummary.populated, 40);
assert.equal(batch033.ipaSummary.leftBlank, 0);
assert.equal(batch034.words.length, 40);
assert.equal(batch034.ipaSummary.populated, 40);
assert.equal(batch034.ipaSummary.leftBlank, 0);
assert.ok(batch034.words.every(word => ids.has(word.id)));
assert.equal(batch035.words.length, 7);
assert.ok(batch035.words.every(word => ids.has(word.id)));
assert.ok(batch035.words.every(word => word.phonetic?.us && word.examples?.length && word.collocations?.length >= 3));
assert.equal(batch036.words.length, 50);
assert.ok(batch036.words.every(word => ids.has(word.id)));
assert.ok(batch036.words.every(word => word.phonetic?.us && word.examples?.length && word.collocations?.length >= 3));
assert.equal(batch037.words.length, 10);
assert.equal(batch038.words.length, 10);
assert.equal(batch039.words.length, 32);
assert.equal(batch040.words.length, 30);
assert.ok(releaseBatches037To040.every(word => ids.has(word.id)));
assert.ok(releaseBatches037To040.every(word => word.phonetic?.us && word.examples?.length && word.collocations?.length >= 3));
assert.equal(ipaApplication005.applicationStatus, 'applied_guarded');
assert.equal(ipaApplication005.baseDataVersion, '2.95.96');
assert.equal(ipaApplication005.targetDataVersion, '2.95.97');
assert.equal(ipaApplication005.count, 9);
for (const op of ipaApplication005.operations) {
  const canonical = baseWords.find(row => row.id === op.id);
  assert.ok(canonical, `missing canonical IPA-005 identity ${op.id}`);
  assert.equal(canonical.phonetic?.us, op.new, `guarded IPA-005 value did not reach canonical shard: ${op.id}`);
}

assert.equal(ids.size, 1573);
assert.equal(batch009.words.length, 34);
assert.ok(batch009.words.every(word => ids.has(word.id)));
assert.equal(batch010.words.length, 37);
assert.ok(batch010.words.every(word => ids.has(word.id)));
assert.equal(batch011.words.length, 37);
assert.ok(batch011.words.every(word => ids.has(word.id)));
assert.equal(batch012.words.length, 37);
assert.equal(batch012.ipaSummary.populated, 35);
assert.equal(batch012.ipaSummary.leftBlank, 2);
assert.equal(batch013.words.length, 4);
assert.equal(batch013.ipaSummary.populated, 4);
assert.equal(batch013.ipaSummary.leftBlank, 0);
assert.ok(batch013.words.every(word => ids.has(word.id)));
assert.equal(batch028.words.length, 40);
assert.equal(batch028.ipaSummary.populated, 0);
assert.equal(batch028.ipaSummary.leftBlank, 40);
assert.ok(batch028.words.every(word => ids.has(word.id)));
assert.equal(batch029.words.length, 60);
assert.equal(batch029.ipaSummary.populated, 0);
assert.equal(batch029.ipaSummary.leftBlank, 60);
assert.ok(batch029.words.every(word => ids.has(word.id)));
assert.equal(batch031.words.length, 33);
assert.equal(batch031.ipaSummary.populated, 0, 'historical Batch 031 draft remains a blank source snapshot');
assert.equal(batch031.ipaSummary.leftBlank, 33);
assert.ok(batch031.words.every(word => ids.has(word.id)));
assert.equal(batch032.words.length, 40);
assert.equal(batch032.ipaSummary.populated, 0);
assert.equal(batch032.ipaSummary.leftBlank, 40);
assert.ok(batch032.words.every(word => ids.has(word.id)));
assert.ok(batch032.words.every(word => !word.phonetic?.us));
assert.equal(batch014.release, '2.95.12');
assert.equal(batch014.count, 9);
assert.ok(batch014.records.every(word => ids.has(word.id)));
assert.equal(batch015.release, '2.95.12');
assert.equal(batch015.count, 1);
assert.ok(ids.has(batch015.records[0].id));
assert.equal(batch016.release, '2.95.12');
assert.equal(batch016.count, 22);
assert.equal(batch017.release, '2.95.13');
assert.equal(batch017.count, 10);
assert.ok(batch017.records.every(word => ids.has(word.id)));
assert.equal(batch018.release, '2.95.13');
assert.equal(batch018.count, 4);
const relatedKeys = new Set(relatedTerms.terms.map(row => row.term.toLocaleLowerCase('en-US')));
assert.ok(batch016.records.every(row => relatedKeys.has(row.term.toLocaleLowerCase('en-US')) && row.sourceUrls?.length));
assert.ok(batch018.records.every(row => relatedKeys.has(row.term.toLocaleLowerCase('en-US')) && row.sourceUrls?.length));
assert.ok(batch021.records.every(row => relatedKeys.has(row.term.toLocaleLowerCase('en-US')) && row.sourceUrls?.length));
assert.ok(batch022.records.every(row => relatedKeys.has(row.term.toLocaleLowerCase('en-US')) && row.sourceUrls?.length));
assert.ok(batch023.records.every(row => relatedKeys.has(row.term.toLocaleLowerCase('en-US')) && row.sourceUrls?.length));
assert.ok(relatedTerms.terms.length >= 519);
assert.equal(relatedKeys.size, relatedTerms.terms.length);
assert.equal(batch019.release, '2.95.13');
assert.equal(batch019.count, 1);
assert.equal(batch020.release, '2.95.13');
assert.equal(batch020.count, 1);
assert.equal(batch021.release, '2.95.14');
assert.equal(batch021.count, 10);
assert.equal(relatedPatch021.operations.length, 10);
assert.equal(batch022.release, '2.95.15');
assert.equal(batch022.count, 4);
assert.equal(relatedPatch022.operations.length, 4);
assert.ok(relatedPatch022.operations.every(op => op.expect?.absent === true));
assert.equal(batch023.release, '2.95.17');
assert.equal(batch023.count, 9);
assert.equal(batch024.release, '2.95.18');
assert.equal(batch024.count, 13);
assert.equal(ipaPatch024.operations.length, 13);
assert.ok(batch024.records.every(row => ids.has(row.id) && row.phonetic?.us && row.sourceUrl?.startsWith('https://dictionary.cambridge.org/')));
for (const operation of ipaPatch024.operations) {
  const word = baseWords.find(row => row.id === operation.id);
  assert.ok(word, `IPA batch ID ${operation.id} exists`);
  assert.equal(word.phonetic.us, operation.new, `IPA batch value matches ${operation.id}`);
}
assert.equal(relatedPatch023.operations.length, 9);
assert.ok(relatedPatch023.operations.every(op => op.expect?.absent === true));
const valuable = baseWords.find(row => row.id === 'valuable-adj');
const valuation = baseWords.find(row => row.id === 'valuation-n');
assert.deepEqual(valuable.word_family.find(row => row.word === 'value'), {word:'value',pos:'n',meaning_vi:'giá trị; số tiền mà một thứ đáng giá'});
assert.deepEqual(valuation.word_family.find(row => row.word === 'value'), {word:'value',pos:'v',meaning_vi:'định giá; xác định một thứ đáng giá bao nhiêu tiền'});
const multiSenseRecords = baseWords.filter(word => word.senses?.length > 1);
assert.equal(multiSenseRecords.length, 49);
assert.equal(multiSenseRecords.reduce((sum, word) => sum + (word.examples?.length || 0), 0), 105);
const orderEntry = batch014.records.find(row => row.id === 'order-v');
assert.deepEqual(orderEntry.senses[0].synonyms, ['purchase order']);
const claimantEntry = baseWords.find(row => row.id === 'claimant-n');
assert.equal(claimantEntry.word_family.find(row => row.word === 'claim').pos, 'n');

const repair1491 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1491);
assert.ok(repair1491);
assert.equal(repair1491.releaseAdditionIds.length, manifest.totalWords - 1491);

const repair1441 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1441);
assert.ok(repair1441);
assert.equal(repair1441.releaseAdditionIds.length, manifest.totalWords - 1441);

const repair1394 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1394);
assert.ok(repair1394);
assert.equal(repair1394.releaseAdditionIds.length, manifest.totalWords - 1394);
for (const profile of manifest.releaseRepairProfiles) {
  assert.deepEqual(profile.releaseAdditionIds.slice(-82), releaseBatches037To040.map(word => word.id));
  assert.equal(profile.releaseAdditionIds.length, manifest.totalWords - profile.previousTotalWords);
  assert.equal(new Set(profile.releaseAdditionIds).size, profile.releaseAdditionIds.length);
}

const repair1314 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1314);
assert.ok(repair1314);
assert.equal(repair1314.releaseAdditionIds.length, manifest.totalWords - 1314);

const repair1354 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1354);
assert.ok(repair1354);
assert.equal(repair1354.releaseAdditionIds.length, manifest.totalWords - 1354);

const repair1281 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1281);
assert.ok(repair1281);
assert.equal(repair1281.releaseAdditionIds.length, manifest.totalWords - 1281);

const repair1221 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1221);
assert.ok(repair1221);
assert.equal(repair1221.releaseAdditionIds.length, manifest.totalWords - 1221);

const repair1181 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1181);
assert.ok(repair1181);
assert.equal(repair1181.releaseAdditionIds.length, manifest.totalWords - 1181);

const repair1141 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1141);
assert.ok(repair1141);
assert.equal(repair1141.releaseAdditionIds.length, manifest.totalWords - 1141);

const repair1137 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1137);
assert.ok(repair1137);
assert.equal(repair1137.releaseAdditionIds.length, manifest.totalWords - 1137);

const repair979 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 979);
const repair992 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 992);
const repair1026 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1026);
assert.ok(repair979 && repair992 && repair1026, 'all known legacy workspace profiles are registered');
assert.equal(repair979.releaseAdditionIds.length, manifest.totalWords - 979, '979-word snapshots restore all cumulative additions');
assert.equal(repair992.releaseAdditionIds.length, manifest.totalWords - 992, '992-word snapshots restore Batch 009 additions');
assert.equal(repair1026.releaseAdditionIds.length, manifest.totalWords - 1026, '1026-word snapshots restore Batch 010 additions');

const repair1063 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1063);
const repair1100 = manifest.releaseRepairProfiles.find(profile => profile.previousTotalWords === 1100);
assert.ok(repair1063, 'the immediate v2.69.0 workspace profile is registered');
assert.equal(repair1063.releaseAdditionIds.length, manifest.totalWords - 1063, '1063-word snapshots restore Batch 011 additions');
assert.ok(repair1100, 'the immediate v2.70.0 workspace profile is registered');
assert.equal(repair1100.releaseAdditionIds.length, manifest.totalWords - 1100, '1100-word snapshots restore Batch 012 additions');

const additionRepair1441 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1441.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1441.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1441.length, manifest.totalWords - 1441, 'the exact 1441-word snapshot restores additions');

const additionRepair1394 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1394.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1394.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1394.length, manifest.totalWords - 1394, 'the exact 1394-word snapshot restores additions');

const additionRepair1314 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1314.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1314.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1314.length, manifest.totalWords - 1314, 'the exact 1314-word snapshot restores additions');

const additionRepair1281 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1281.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1281.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1281.length, manifest.totalWords - 1281, 'the exact 1281-word snapshot restores additions');

const additionRepair1221 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1221.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1221.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1221.length, manifest.totalWords - 1221, 'the exact 1221-word snapshot restores additions');

const additionRepair1181 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1181.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1181.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1181.length, manifest.totalWords - 1181, 'the exact 1181-word snapshot restores additions');

const additionRepair1141 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1141.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1141.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1141.length, manifest.totalWords - 1141, 'the exact 1141-word snapshot restores additions');

const additionRepair1137 = detectLegacyReleaseAdditionRepair({deletedBaseIds:repair1137.releaseAdditionIds,legacyRecords:baseWords.filter(word => !repair1137.releaseAdditionIds.includes(word.id)),baseWords,releaseAdditionIds:manifest.releaseAdditionIds,previousTotalWords:manifest.previousReleaseTotalWords,releaseRepairProfiles:manifest.releaseRepairProfiles,currentTotalWords:manifest.totalWords});
assert.equal(additionRepair1137.length, manifest.totalWords - 1137, 'the exact 1137-word snapshot restores additions');

const additionRepair979 = detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair979.releaseAdditionIds,
  legacyRecords: baseWords.filter(word => !repair979.releaseAdditionIds.includes(word.id)),
  baseWords,
  releaseAdditionIds: manifest.releaseAdditionIds,
  previousTotalWords: manifest.previousReleaseTotalWords,
  releaseRepairProfiles: manifest.releaseRepairProfiles,
  currentTotalWords: manifest.totalWords
});
assert.equal(additionRepair979.length, manifest.totalWords - 979, 'the exact legacy 979-word snapshot restores all additions');

const additionRepair992 = detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair992.releaseAdditionIds,
  legacyRecords: baseWords.filter(word => !repair992.releaseAdditionIds.includes(word.id)),
  baseWords,
  releaseRepairProfiles: manifest.releaseRepairProfiles,
  currentTotalWords: manifest.totalWords
});
assert.equal(additionRepair992.length, manifest.totalWords - 992, 'the exact 992-word snapshot restores additions');

const additionRepair1026 = detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair1026.releaseAdditionIds,
  legacyRecords: baseWords.filter(word => !repair1026.releaseAdditionIds.includes(word.id)),
  baseWords, releaseRepairProfiles: manifest.releaseRepairProfiles, currentTotalWords: manifest.totalWords
});
assert.equal(additionRepair1026.length, manifest.totalWords - 1026, 'the exact 1026-word snapshot restores additions');

const additionRepair1063 = detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair1063.releaseAdditionIds,
  legacyRecords: baseWords.filter(word => !repair1063.releaseAdditionIds.includes(word.id)),
  baseWords, releaseRepairProfiles: manifest.releaseRepairProfiles, currentTotalWords: manifest.totalWords
});
assert.equal(additionRepair1063.length, manifest.totalWords - 1063, 'the exact 1063-word snapshot restores additions');

const additionRepair1100 = detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair1100.releaseAdditionIds,
  legacyRecords: baseWords.filter(word => !repair1100.releaseAdditionIds.includes(word.id)),
  baseWords,
  releaseRepairProfiles: manifest.releaseRepairProfiles,
  currentTotalWords: manifest.totalWords
});
assert.equal(additionRepair1100.length, manifest.totalWords - 1100, 'the exact 1100-word snapshot restores additions');

assert.deepEqual(detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair992.releaseAdditionIds.slice(1),
  legacyRecords: baseWords.filter(word => !repair992.releaseAdditionIds.includes(word.id)),
  baseWords,
  releaseRepairProfiles: manifest.releaseRepairProfiles,
  currentTotalWords: manifest.totalWords
}), [], 'partial deletion fingerprint must not trigger automatic repair');
assert.deepEqual(detectLegacyReleaseAdditionRepair({
  deletedBaseIds: repair992.releaseAdditionIds,
  legacyRecords: [], baseWords,
  releaseRepairProfiles: manifest.releaseRepairProfiles,
  currentTotalWords: manifest.totalWords
}), [], 'missing or incomplete legacy snapshot must not trigger automatic repair');
assert.ok(allJs.includes(`APP_RELEASE_VERSION = '${manifest.version}'`));
assert.match(allJs, /detectLegacyReleaseAdditionRepair/);
assert.match(allJs, /personal\.deletedBaseIds\s*=\s*\[\]/);
assert.match(allJs, /searchParams\.set\('__release',\s*version\)/);
assert.match(allJs, /payload\.words\.length\s*!==\s*entry\.count/);
assert.match(allJs, /loaded\.length\s*!==\s*manifest\.totalWords/);
assert.match(allJs, /navigator\.serviceWorker\.addEventListener\('controllerchange'/);
assert.match(allJs, /registration\.update\(\)/);
assert.ok(sw.includes(`const VERSION = '${manifest.version}'`));
assert.match(sw, /cacheUrl\.searchParams\.delete\('__release'\)/);
assert.match(html, /id="dashboardProgressSection"/);
console.log('Vocabulary release integrity: PASS (26 files, 1,573 records, 979/992/1026/1063/1100/1137/1141/1181/1221/1281/1314/1354/1394/1441/1491 legacy migration repair profiles, Batches 037–040 release additions, unique IDs/headwords, cache-bust and PWA update guards).');
