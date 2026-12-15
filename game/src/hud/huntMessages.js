// The one big line under the pictures: the latest event for a moment (a find, a miss, a lantern),
// otherwise the dusk warning that drives the hunt's main choice.
import { duskWarning, warningText } from '../pressure/timePressureInTheFrame.js';
import { KIND_WORDS } from '../differences/differenceKinds.js';

const HOLD = 1.8;

export function currentMessage(hunt) {
  if (hunt.outcome === 'clear') return { text: 'ALL FOUND BEFORE NIGHT', colour: '#b8ffcf' };
  if (hunt.outcome === 'night') return { text: 'NIGHT FELL · THE MISSED ONES ARE RINGED IN RED', colour: '#ff9a9a' };
  const ev = [...hunt.events].reverse().find((e) => e.type !== 'again');
  const w = duskWarning(hunt);
  if (ev && hunt.clock - ev.at < HOLD && !(ev.type === 'find' && w.soon > 0)) {
    if (ev.type === 'find') {
      const d = hunt.diffs.find((x) => x.id === ev.id);
      const what = d ? `${d.label.toUpperCase()} · ${KIND_WORDS[d.kind]}` : 'FOUND';
      return { text: `${what} · +${ev.points} ${ev.lit ? 'IN DAYLIGHT' : 'AT DUSK (HALF)'}`, colour: ev.lit ? '#b8ffcf' : '#ffc4f3' };
    }
    if (ev.type === 'miss') return { text: `MISS · SHADOW +${ev.penalty}s · COMBO RESET`, colour: '#ff9a9a' };
    if (ev.type === 'lantern') return { text: 'LANTERN −1 · ONE IS INSIDE THE CIRCLE · STAYS LIT · COMBO RESET', colour: '#ffd38a' };
    if (ev.type === 'noLantern') return { text: 'NO LANTERNS LEFT', colour: '#ff9a9a' };
    const before = hunt.events[hunt.events.indexOf(ev) - 1];
    if (ev.type === 'swallowed' && before?.type === 'miss' && before.at === ev.at) {
      return { text: `MISS · SHADOW +${before.penalty}s · IT SWALLOWED A HIDDEN ONE`, colour: '#ff9a9a' };
    }
    if (ev.type === 'swallowed') return { text: 'THE DUSK SWALLOWED A HIDDEN ONE · NOW HALF POINTS · A LANTERN RESCUES IT', colour: '#ffc4f3' };
  }
  return { text: warningText(w), colour: w.soon > 0 ? '#ffb84d' : w.dark > 0 ? '#ffc4f3' : '#e8f4ff', urgent: w.soon > 0 };
}
