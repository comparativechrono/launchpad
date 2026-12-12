/* When a step of a lab ticks itself. In the course, a step that the lab can see being done says so in its data-auto
   attribute: the name of an event the lab sends, and perhaps a comparison with the number it sends with it, such as
   "scope:measure:liver>=3" (three measurements on the liver). Several conditions separated by | mean any one of
   them. These are the course's own rules (assets/js/course.js on the course website), so a step ticks in the game
   exactly when it would in the course. tools/check.mjs uses this file too, to check every condition. */

const RE = /^([\w:.-]+)\s*(>=|<=|==|=|>|<)?\s*(.*)$/;
const COMPARE = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '<': (a, b) => a < b, '=': (a, b) => a === b, '==': (a, b) => a === b };

/** The conditions in a data-auto attribute: [{ name, op, value }], or null for one that can't be read. */
export function parseAuto(auto) {
  return String(auto || '').split('|').map((c) => c.trim()).filter(Boolean).map((c) => {
    const m = c.match(RE);
    if (!m || (m[2] ? !Number.isFinite(parseFloat(m[3])) : m[3] !== '')) return null;
    return { name: m[1], op: m[2] || null, value: m[2] ? parseFloat(m[3]) : null };
  });
}

/** Does the event name, sent with this value, meet the condition? */
export function meets(auto, name, value) {
  for (const c of parseAuto(auto)) {
    if (!c || c.name !== name) continue;
    if (!c.op) return true;
    const a = typeof value === 'number' ? value : parseFloat(value);
    if (Number.isFinite(a) && COMPARE[c.op](a, c.value)) return true;
  }
  return false;
}

/** An event that meets a condition: for the self-test, which plays the labs' steps without the labs. */
export function exampleEvent(auto) {
  const c = parseAuto(auto).find(Boolean);
  if (!c) return null;
  const v = !c.op ? 1 : c.op === '>' ? c.value + 1 : c.op === '<' ? c.value - 1 : c.value;
  return { name: c.name, value: v };
}
