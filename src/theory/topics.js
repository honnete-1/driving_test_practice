// Every topic a learner can practise. To add one: write its file, add it here, and give it a title in strings.js (quiz.topics).
import { PRIORITY } from './priority.js';
import { SIGNS } from './signs.js';
import { SPEED } from './speed.js';
// cover is the picture on its button on the home screen
export const TOPICS = { signs: { list: SIGNS, cover: 'give' }, priority: { list: PRIORITY, cover: 'right' }, speed: { list: SPEED, cover: 'limit' } };
export const ALL = Object.values(TOPICS).flatMap(t => t.list);
