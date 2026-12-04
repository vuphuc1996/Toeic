"""Read-only candidate audit contract and deterministic report tests."""
import importlib.util, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
SPEC=importlib.util.spec_from_file_location('glossary_candidate_audit',ROOT/'tools/audit-related-glossary-candidates.py')
MODULE=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(MODULE)
class RelatedGlossaryCandidateAuditTests(unittest.TestCase):
 def test_counts_reconcile(self):
  d=MODULE.collect(); manifest=__import__('json').loads((ROOT/'data/manifest.json').read_text(encoding='utf-8')); self.assertEqual(d['version'],manifest['version']); self.assertEqual(d['vocabulary_count'],manifest['totalWords']); self.assertEqual(d['glossary_count'],601); self.assertEqual(d['referenced_distinct'],804)
  self.assertEqual(d['covered']+d['missing_distinct'],d['referenced_distinct']); self.assertEqual(d['missing_occurrences'],215); self.assertEqual(d['missing_distinct'],214); self.assertEqual(d['canonical_candidates'],0)
 def test_missing_candidates_ranked_unique_and_tiered(self):
  d=MODULE.collect(); terms=[x['term'] for x in d['missing']]
  self.assertEqual(len(terms),d['missing_distinct']); self.assertEqual(len(terms),len(set(terms)))
  self.assertEqual(d['missing'],sorted(d['missing'],key=lambda x:(-x['references'],x['term'])))
  self.assertTrue(all(x['tier'] in {'single-sense-review','multi-sense-review','no-canonical-headword'} for x in d['missing']))
  self.assertTrue(all((x['preview'] is None) == (not x['canonical']) for x in d['missing']))
  canonical_candidates={x['term'] for x in d['missing'] if x['canonical']}
  self.assertEqual(len(canonical_candidates),0)
  self.assertEqual(canonical_candidates,set())
 def test_definition_categories_reconcile(self):
  d=MODULE.collect(); c=d['definition_category_counts']
  self.assertEqual(sum(c.values()),d['glossary_count']); self.assertEqual(c['missing'],0); self.assertEqual(c['placeholder'],0); self.assertEqual(c['present'],601)
 def test_current_snapshot_reconciles_with_live_metrics(self):
  d=MODULE.collect()
  report=(ROOT/'docs/reports/RELATED_GLOSSARY_CANDIDATE_AUDIT_CURRENT.md').read_text(encoding='utf-8')
  expected={
   'snapshot':'v2.96.0',
   'vocabulary':f"Vocabulary headwords: **{d['vocabulary_count']:,}**",
   'glossary':f"Glossary entries: **{d['glossary_count']:,}**",
   'references':f"Referenced unique related terms: **{d['referenced_distinct']:,}**",
   'covered':f"Covered by exact case-insensitive glossary join: **{d['covered']:,}**",
   'missing':f"Missing unique terms: **{d['missing_distinct']:,}** (**{d['missing_occurrences']:,}** relation references)",
   'canonical':f"Missing terms with an exact canonical headword available for sense review: **{d['canonical_candidates']}**",
  }
  self.assertIn(expected['snapshot'],report)
  for key,value in expected.items():
   if key!='snapshot':
    with self.subTest(metric=key): self.assertIn(value,report)

 def test_audit_is_read_only_and_deterministic(self):
  a=MODULE.collect(); b=MODULE.collect(); self.assertEqual(a,b); report=MODULE.render(a)
  self.assertIn('Audit-only',report); self.assertIn('Review tier',report); self.assertIn('Definition audit',report)
if __name__=='__main__': unittest.main()
