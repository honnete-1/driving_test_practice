// What a theory question looks like, and the check that every question must pass. No drawing, also runs in Node.
//   id          short and unique. Never change it: the learner's progress is stored under it
//   topic       a name in topics.js, and the first word of the id
//   picture     a name in pictures.js, or null
//   en, rw      { q: the question, answers: 4 texts in the same order in both languages, reason: why }
//   correct     the place of the right answer, counted from 0. The app mixes the order each time
//   article     { law: a name in LAWS, n: the article }
//   checkedOn   the day we last compared it with the law, year-month-day
//   reviewedBy  null until a driving instructor has approved it, then their name. The app shows "not yet reviewed" while it is null
export const LAWS = {
  d2002: { en: 'Presidential Decree n° 85/01 of 02/09/2002', rw: 'Iteka rya Perezida n° 85/01 ryo ku wa 02/09/2002' },
  o2015: { en: 'Presidential Order n° 25/01 of 25/02/2015', rw: 'Iteka rya Perezida n° 25/01 ryo ku wa 25/02/2015' },
  l2026: { en: 'Law n° 014/2026 of 06/03/2026', rw: 'Itegeko n° 014/2026 ryo ku wa 06/03/2026' }
};
// Short way to write questions: each language is a list with the question, the right answer, three wrong answers and the reason
export function maker(topic, checkedOn, reviewedBy = null) {
  const side = ([q, ...rest]) => ({ q, answers: rest.slice(0, 4), reason: rest[4] });
  return (id, picture, law, n, en, rw) => ({ id, topic, picture, en: side(en), rw: side(rw), correct: 0, article: { law, n }, checkedOn, reviewedBy });
}
// Returns what is wrong with a question, in plain words. An empty list means it is good
export function problems(q, pictures) {
  const bad = [], text = s => typeof s === 'string' && s.trim() === s && s.length > 0;
  if (!/^[a-z]+-[a-z0-9-]+$/.test(q.id || '')) bad.push('the id is missing or has strange letters');
  if (!q.topic || !q.id?.startsWith(q.topic + '-')) bad.push('the id does not start with the topic');
  if (q.picture !== null && !pictures[q.picture]) bad.push('the picture does not exist');
  for (const l of ['en', 'rw']) {
    const t = q[l]; if (!t || !text(t.q) || !text(t.reason) || t.answers?.length !== 4 || !t.answers.every(text)) { bad.push(`${l}: a text is missing, or there are not 4 answers`); continue; }
    if (new Set(t.answers.map(a => a.toLowerCase())).size !== 4) bad.push(`${l}: two answers are the same`);
  }
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) bad.push('no right answer');
  if (!LAWS[q.article?.law] || !/^\d+( bis)?(\(\w+\))*$/.test(q.article?.n || '')) bad.push('no article');
  if (!/^\d{4}-\d\d-\d\d$/.test(q.checkedOn || '') || Number.isNaN(Date.parse(q.checkedOn)) || Date.parse(q.checkedOn) > Date.now() + 864e5) bad.push('no good date');
  if (q.reviewedBy !== null && !text(q.reviewedBy)) bad.push('reviewedBy must be null or a name');
  return bad;
}
