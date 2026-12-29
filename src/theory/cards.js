// Short ways to write the cards and tips of a study lesson. What a card must have is explained in study.js.
const DAY = '2026-12-29', side = ([name, text]) => ({ name, text });
export const law = (id, picture, n, en, rw, l = 'd2002') => ({ id: 'study-' + id, picture, en: side(en), rw: side(rw), article: { law: l, n }, checkedOn: DAY, reviewedBy: null });
export const abroad = (id, picture, sign, en, rw) => ({ id: 'study-' + id, picture, en: side(en), rw: side(rw), sign, checkedOn: DAY, reviewedBy: null });
export const tip = (n, en, rw, l = 'd2002') => ({ en, rw, article: { law: l, n } });
