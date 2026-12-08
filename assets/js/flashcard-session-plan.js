export function buildFlashSessionPlan(topicWords, allWords, sessionSize = 10) {
  if (!Number.isInteger(sessionSize) || sessionSize < 1) {
    throw new RangeError('Flashcard session size must be a positive integer.');
  }
  const uniqueById = words => {
    const seen = new Set();
    return (Array.isArray(words) ? words : []).filter(word => {
      const id = String(word?.id || '');
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  };
  const topic = uniqueById(topicWords);
  const all = uniqueById(allWords);
  const topicIds = new Set(topic.map(word => String(word.id)));
  const supplementalPoolSize = all.filter(word => !topicIds.has(String(word.id))).length;
  const selectedTopicCount = Math.min(sessionSize, topic.length);
  const supplementalCount = Math.min(sessionSize - selectedTopicCount, supplementalPoolSize);
  const availableSessionCount = selectedTopicCount + supplementalCount;
  return {
    topicCount: topic.length,
    selectedTopicCount,
    supplementalPoolSize,
    supplementalCount,
    availableSessionCount,
    sessionSize,
    canStart: availableSessionCount === sessionSize
  };
}
