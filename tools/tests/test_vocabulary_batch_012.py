"""Structural regression tests for the v2.71.0 TOEIC vocabulary batch."""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class VocabularyBatch012Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.batch = json.loads((ROOT / 'data/vocabulary/batch-012.json').read_text(encoding='utf-8'))
        cls.batch_035 = json.loads((ROOT / 'data/vocabulary/batch-035.json').read_text(encoding='utf-8'))
        cls.batch_036 = json.loads((ROOT / 'data/vocabulary/batch-036.json').read_text(encoding='utf-8'))
        cls.current_batches = [
            json.loads((ROOT / f'data/vocabulary/batch-{num}.json').read_text(encoding='utf-8'))
            for num in ('037', '038', '039', '040')
        ]
        cls.manifest = json.loads((ROOT / 'data/manifest.json').read_text(encoding='utf-8'))
        cls.records = {}
        for entry in cls.manifest['letters']:
            data = json.loads((ROOT / entry['file'].removeprefix('./')).read_text(encoding='utf-8'))
            for row in data['words']:
                cls.records[row['id']] = row
        cls.ledger = json.loads((ROOT / 'docs/reports/CMUDICT_IPA_BACKFILL_v2.71.0.json').read_text(encoding='utf-8'))
        cls.ledger_ids = {row['id'] for row in cls.ledger['records']}

    def test_batch_metadata_and_size(self):
        self.assertEqual(self.batch['version'], '2.71.0')
        self.assertEqual(self.batch['batch'], '012')
        self.assertEqual(self.batch['count'], 37)
        self.assertEqual(len(self.batch['words']), 37)
        self.assertIn('Contracts', self.batch['focus'])
        self.assertIn('Facilities', self.batch['focus'])

    def test_each_record_has_editorial_content_and_three_collocations(self):
        ids = set()
        for item in self.batch['words']:
            self.assertNotIn(item['id'], ids)
            ids.add(item['id'])
            record = self.records[item['id']]
            self.assertEqual(record['word'], item['word'])
            self.assertTrue(record['senses'][0]['definition_en'].strip())
            self.assertTrue(record['senses'][0]['meaning_vi'].strip())
            self.assertGreaterEqual(len(record['collocations']), 3, record['word'])
            self.assertTrue(record['examples'][0]['en'].strip())
            self.assertTrue(record['examples'][0]['vi'].strip())
            self.assertEqual(record['examples'][0]['sense_index'], 0)

    def test_only_source_linked_ipa_is_present(self):
        self.assertEqual(self.batch['ipaSummary']['populated'], 35)
        self.assertEqual(self.batch['ipaSummary']['leftBlank'], 2)
        blank = {row['word'] for row in self.batch['words'] if not row['phonetic']['us']}
        self.assertEqual(blank, {'ventilation', 'dispute'})
        for row in self.batch['words']:
            if row['phonetic']['us']:
                self.assertIn(row['id'], self.ledger_ids, row['word'])

    def test_release_delta_and_migration_profile_are_exact(self):
        current_addition_ids = [
            row['id'] for batch in self.current_batches for row in batch['words']
        ]
        self.assertEqual(self.manifest['totalWords'], 1573)
        self.assertEqual(self.manifest['previousReleaseTotalWords'], 1491)
        self.assertEqual(self.manifest['releaseAdditionIds'], current_addition_ids)
        self.assertEqual([b['batch'] for b in self.current_batches], ['037', '038', '039', '040'])
        self.assertEqual(len(current_addition_ids), 82)
        self.assertEqual(self.batch_035['batch'], '035')
        self.assertEqual(self.batch_036['batch'], '036')
        self.assertEqual(len(self.batch_036['words']), 50)
        profile = next(x for x in self.manifest['releaseRepairProfiles'] if x['previousTotalWords'] == 1100)
        self.assertEqual(profile['releaseAdditionIds'][:37], [row['id'] for row in self.batch['words']])
        self.assertEqual(profile['releaseAdditionIds'][-139:-132], [row['id'] for row in self.batch_035['words']])
        self.assertEqual(profile['releaseAdditionIds'][-132:-82], [row['id'] for row in self.batch_036['words']])
        self.assertEqual(profile['releaseAdditionIds'][-82:], current_addition_ids)
        self.assertEqual(len(profile['releaseAdditionIds']), 473, 'legacy 1100-word snapshots restore all additions through Batch 040')


if __name__ == '__main__':
    unittest.main()
