/* Every task in the game, by id, by guide and by the object that offers it. */
import m01 from './m01.js'; import m02 from './m02.js'; import m03 from './m03.js'; import m04 from './m04.js';
import m05 from './m05.js'; import m06 from './m06.js'; import m07 from './m07.js'; import m08 from './m08.js';
import m09 from './m09.js'; import m10 from './m10.js'; import m11 from './m11.js'; import m12 from './m12.js';
import { CASE_TASKS } from '../cases.js';

export const MODULE_TASKS = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12];
export const TASKS = [...MODULE_TASKS.flat(), ...CASE_TASKS];
export const taskById = Object.fromEntries(TASKS.map((t) => [t.id, t]));
export const tasksOfGuide = (g) => TASKS.filter((t) => t.guide === g && !(t.case === 'maya'));
/** The tasks that count towards a guide's career file: their own module's tasks. */
export const moduleTasksOfGuide = (g) => MODULE_TASKS.flat().filter((t) => t.guide === g);
