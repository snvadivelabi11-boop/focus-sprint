'use strict';
const timer = new SprintTimer();
const $ = id => document.getElementById(id);
const phase = $('phase'), status = $('status'), toggle = $('toggle');
const focus = $('focus'), rest = $('break'), apply = $('apply'), message = $('config-message');
const time = $('time'), complete = $('completed'), ring = $('ring');
const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };

function render() {
  const remaining = timer.tick();
  const seconds = Math.ceil(remaining / 1000);
  const digits = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
    String(seconds % 60).padStart(2, '0');
  const isFocus = timer.mode === 'focus';
  $('timer-card').dataset.mode = timer.mode;
  set(phase, isFocus ? 'Focus session' : 'Break session');
  set(time, digits);
  set(complete, String(timer.completed));
  ring.setAttribute('stroke-dasharray', (100 * (1 - remaining / timer.duration)) + ' 100');
  const labels = {
    ready: ['Ready to ' + (isFocus ? 'focus' : 'rest'), 'Start ' + timer.mode],
    running: ['In progress', 'Pause'],
    paused: ['Paused', 'Resume'],
    done: [isFocus ? 'Focus complete. Time for a break!' : 'Break complete. Ready to focus?', isFocus ? 'Start break' : 'Start focus']
  };
  set(status, labels[timer.status][0]);
  set(toggle, labels[timer.status][1]);
  focus.disabled = rest.disabled = apply.disabled = timer.status !== 'ready';
  document.title = digits + ' · Focus Sprint';
}

toggle.addEventListener('click', () => {
  if (timer.status === 'running') timer.pause();
  else timer.start();
  set(message, 'Reset timer to edit durations.');
  render();
});
$('reset').addEventListener('click', () => {
  timer.reset();
  set(message, 'Set your pace before starting.');
  render();
});
$('settings').addEventListener('submit', event => {
  event.preventDefault();
  if (timer.configure(focus.valueAsNumber, rest.valueAsNumber)) {
    set(message, 'Durations updated.');
  } else {
    set(message, 'Choose valid durations; focus 1–120, break 1–60.');
  }
  render();
});
document.addEventListener('visibilitychange', render);
window.addEventListener('focus', render);
window.setInterval(render, 250);
render();
