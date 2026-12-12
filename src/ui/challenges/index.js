/* Every kind of step a task can have. A step with a q property is a question from the course. */
import { QUESTION_STEPS } from './questions.js';
import { MOLECULAR_STEPS } from './molecular.js';
import { DATA_STEPS } from './datasteps.js';
import { ETHICS_STEPS } from './ethics.js';
import { LAB_STEP } from './lab.js';

export const STEP_TYPES = Object.assign({}, QUESTION_STEPS, MOLECULAR_STEPS, DATA_STEPS, ETHICS_STEPS, LAB_STEP);
