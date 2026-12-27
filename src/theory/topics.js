// Every topic a learner can practise. To add one: write its file, add it here, and give it a title in strings.js (quiz.topics).
import { PRIORITY } from './priority.js';
import { SIGNS } from './signs.js';
// cover is the picture on its button on the home screen
export const TOPICS = { signs: { list: SIGNS, cover: 'give' }, priority: { list: PRIORITY, cover: 'right' } };
export const ALL = Object.values(TOPICS).flatMap(t => t.list);
