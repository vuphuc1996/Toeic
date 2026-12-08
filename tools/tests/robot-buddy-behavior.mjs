import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ROBOT_BEHAVIOR_POLICY,
  getRobotIdleDelayForPage,
  isRobotLearningPage,
  classifyRobotInteraction,
  detectRobotRapidTapPattern,
  advanceRobotAnswerStreak,
  accrueRobotStudyFocus
} from '../../assets/js/robot-buddy.js';

assert.equal(ROBOT_BEHAVIOR_POLICY.sleepAfterMs,6*60*1000,'The mascot sleeps after a quiet window that leaves room for one prior check-in.');
assert.ok(getRobotIdleDelayForPage('practice')<ROBOT_BEHAVIOR_POLICY.sleepAfterMs,'Practice check-in occurs before the mascot sleeps.');
assert.ok(getRobotIdleDelayForPage('listening')<ROBOT_BEHAVIOR_POLICY.sleepAfterMs,'Longer listening check-in still occurs before sleep.');
assert.equal(ROBOT_BEHAVIOR_POLICY.focusedStudyFatigueMs,25*60*1000,'Fatigue is based on 25 minutes of attended study, not page-open time.');
assert.equal(ROBOT_BEHAVIOR_POLICY.maxNudgesPerHour,2,'Proactive check-ins are capped at two per hour.');
assert.equal(ROBOT_BEHAVIOR_POLICY.rapidTapCooldownMs,12*1000,'Detected low-purpose tap bursts enter a short cooldown instead of counting as continued study.');
assert.equal(getRobotIdleDelayForPage('practice'),4*60*1000);
assert.equal(getRobotIdleDelayForPage('reading'),4.5*60*1000);
assert.equal(isRobotLearningPage('dictionary'),true);
assert.equal(isRobotLearningPage('dashboard'),false);

assert.equal(classifyRobotInteraction({page:'dictionary',insideLearningPage:true,isNavigation:true}),'navigation');
assert.equal(classifyRobotInteraction({page:'dictionary',insideLearningPage:true,eventType:'scroll'}),'study');
assert.equal(classifyRobotInteraction({page:'practice',insideLearningPage:true,isAnswerAction:true}),'answer');
assert.equal(classifyRobotInteraction({page:'dashboard',insideLearningPage:true,isControl:true}),'ambient');
assert.equal(classifyRobotInteraction({page:'dictionary',insideLearningPage:false,eventType:'scroll'}),'ambient');

let samples=[];
for(let i=0;i<4;i++){
  const result=detectRobotRapidTapPattern(samples,{at:1000+i*250,page:'dictionary',signature:'same-filter'},1000+i*250);
  samples=result.samples;
  assert.equal(result.triggered,false,'Four taps are not enough to label behavior as unintentional.');
}
const fifth=detectRobotRapidTapPattern(samples,{at:2000,page:'dictionary',signature:'same-filter'},2000);
assert.equal(fifth.triggered,true,'Five repeat taps on one control within the short window trigger a brief confused expression.');
assert.equal(fifth.samples.length,0,'A triggered burst resets its sample window.');
const switchedPage=detectRobotRapidTapPattern(
  [{at:1000,page:'dictionary',signature:'same-filter'},{at:1200,page:'dictionary',signature:'same-filter'}],
  {at:1300,page:'practice',signature:'same-filter'},1300
);
assert.equal(switchedPage.triggered,false,'Taps on different pages are never merged into one burst.');

let burst=[];
for(let i=0;i<7;i++){
  const result=detectRobotRapidTapPattern(burst,{at:5000+i*180,page:'dictionary',signature:i%2?'topic-filter':'letter-filter'},5000+i*180);
  burst=result.samples;
  assert.equal(result.triggered,false,'Seven quick taps across two controls remain below the burst threshold.');
}
const eighth=detectRobotRapidTapPattern(burst,{at:6260,page:'dictionary',signature:'topic-filter'},6260);
assert.equal(eighth.triggered,true,'Eight rapid taps across no more than two controls are recognized as a low-purpose burst.');
let broadBrowseSamples=[];
let broadBrowse={samples:broadBrowseSamples,triggered:false};
for(let i=0;i<8;i++){
  broadBrowse=detectRobotRapidTapPattern(
    broadBrowseSamples,
    {at:7000+i*150,page:'dictionary',signature:'control-'+i},
    7000+i*150
  );
  broadBrowseSamples=broadBrowse.samples;
  assert.equal(broadBrowse.triggered,false,'Broad navigation across many distinct controls is not mislabeled as aimless tapping.');
}
assert.equal(broadBrowseSamples.length,8,'Distinct purposeful controls remain in the rolling sample without triggering a confused reaction.');

let streak={correct:0,wrong:0};
let answer=advanceRobotAnswerStreak(streak,false);
assert.equal(answer.reaction,null);streak=answer.streak;
answer=advanceRobotAnswerStreak(streak,false);
assert.equal(answer.reaction,'concerned');streak=answer.streak;
answer=advanceRobotAnswerStreak(streak,false);
assert.equal(answer.reaction,'encouragement');assert.equal(answer.streak.wrong,0);
streak={correct:0,wrong:0};
answer=advanceRobotAnswerStreak(streak,true);streak=answer.streak;
answer=advanceRobotAnswerStreak(streak,true);streak=answer.streak;
answer=advanceRobotAnswerStreak(streak,true);
assert.equal(answer.reaction,'celebrate','Three confirmed correct answers trigger a short positive reaction.');
assert.equal(answer.streak.correct,0,'Celebration milestone resets so it does not fire on every next answer.');

const focus=accrueRobotStudyFocus({
  focusedMs:60000,sampleAt:100000,lastActivityAt:90000,now:130000,
  page:'practice',visible:true,focused:true
});
assert.equal(focus.active,true);
assert.equal(focus.focusedMs,90000,'Focused time accrues only in a recent, visible learning session.');
const paused=accrueRobotStudyFocus({
  focusedMs:90000,sampleAt:130000,lastActivityAt:90000,now:360001,
  page:'practice',visible:true,focused:true
});
assert.equal(paused.active,false,'Long pauses stop accumulating study focus.');
assert.equal(paused.focusedMs,90000);
const background=accrueRobotStudyFocus({
  focusedMs:90000,sampleAt:130000,lastActivityAt:300000,now:330000,
  page:'practice',visible:false,focused:true
});
assert.equal(background.active,false,'Hidden tabs do not count as attentive study.');
assert.equal(background.focusedMs,90000);

const appSource=readFileSync(new URL('../../assets/js/app.js',import.meta.url),'utf8');
const activityStart=appSource.indexOf('function robotActivity(event){');
const activityEnd=appSource.indexOf('\nfunction initializeRobotIdleWatchers',activityStart);
assert.ok(activityStart>=0&&activityEnd>activityStart,'Robot activity handler is available for focused behavior verification.');
const activityBlock=appSource.slice(activityStart,activityEnd);
assert.ok(activityBlock.includes('if(reactToRapidClicks(event,scope))return;'), 'A detected rapid-tap burst must not be recorded as meaningful study activity.');
assert.ok(appSource.includes('robotRapidTapCooldownUntil=now+ROBOT_BEHAVIOR_POLICY.rapidTapCooldownMs'), 'The app runtime enforces the low-purpose interaction cooldown.');

console.log('PASS: Robot Buddy behavior policy distinguishes navigation, useful study, rapid-tap bursts/cooldown, confirmed answer streaks, active study focus, idle sleep and gentle check-ins.');
