import importlib.util, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
SPEC=importlib.util.spec_from_file_location('render_missing_ipa_review_queue', ROOT/'tools/render_missing_ipa_review_queue.py')
MODULE=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(MODULE)
class MissingIpaMarkdownReportTests(unittest.TestCase):
    def test_report_reconciles_counts_and_preserves_review_boundary(self):
        payload={'canonicalMissingUsIpaCount':2,'source':'CMUdict','statusCounts':{'single_pronunciation_candidate':1,'multiple_pronunciations_review':1},'records':[{'id':'a','word':'alpha','status':'single_pronunciation_candidate','arpabet_variants':[['AE1','L','F','AH0']],'decision':'review_only_no_auto_apply'},{'id':'b','word':'beta','status':'multiple_pronunciations_review','arpabet_variants':[['B','EY1'],['B','IY1']],'decision':'review_only_no_auto_apply'}]}
        report=MODULE.render(payload)
        self.assertIn('Missing US IPA records: **2**',report)
        self.assertIn('| single_pronunciation_candidate | 1 |',report)
        self.assertIn('B EY1<br>B IY1',report)
        self.assertIn('no IPA values are applied automatically',report)
        self.assertIn('not an approved IPA transcription',report)
    def test_sense_table_shows_pos_and_keeps_candidate_unassigned(self):
        payload={
            'release':'2.95.86','canonicalMissingUsIpaCount':1,'source':'CMUdict',
            'sourcePackage':'cmudict','sourcePackageVersion':'1.1.3',
            'statusCounts':{'single_pronunciation_candidate':1},
            'senseReviewSummary':{
                'candidate_headwords':1,'candidate_sense_rows':2,'single_sense_headwords':0,
                'multi_sense_headwords':1,'headwords_without_sense_rows':0,
                'unassigned_sense_rows':2,'sense_rows_requiring_human_review':2,'pos_counts':{'n':1,'v':1},'cefr_counts':{'B1':1,'B2':1}
            },
            'records':[{
                'id':'record-nv','word':'record','status':'single_pronunciation_candidate',
                'arpabet_variants':[['R','EH1','K','ER0','D']],
                'decision':'review_only_no_auto_apply',
                'sense_review':[
                    {'sense_index':0,'pos':'n','cefr_level':'B1','meaning_vi':'bản ghi','definition_en':'a thing constituting a piece of evidence','candidate_association':'unassigned_to_sense','review_required':True},
                    {'sense_index':1,'pos':'v','cefr_level':'B2','meaning_vi':'ghi lại','definition_en':'to set down in writing or another form','candidate_association':'unassigned_to_sense','review_required':True}
                ]
            }]
        }
        report=MODULE.render(payload)
        self.assertIn('## POS / sense-level editorial queue',report)
        self.assertIn('| record | record-nv | 1 | n | B1 | bản ghi | a thing constituting a piece of evidence | unassigned_to_sense |',report)
        self.assertIn('| record | record-nv | 2 | v | B2 | ghi lại | to set down in writing or another form | unassigned_to_sense |',report)
        self.assertIn("CMUdict does not provide this project's canonical POS/sense mapping",report)
    def test_empty_queue_renders_without_failure(self):
        report=MODULE.render({'canonicalMissingUsIpaCount':0,'records':[],'statusCounts':{}})
        self.assertIn('Missing US IPA records: **0**',report)
        self.assertIn('Candidate and review records',report)
if __name__=='__main__': unittest.main()
