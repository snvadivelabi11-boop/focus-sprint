# Focus Sprint

A compact, dependency-free study and work timer for the browser. Alternate focused work and rest without a login, a server, or an internet connection.

## Quick start

1. Download or clone the repository.
2. Open `index.html` in a modern browser.
3. Choose your focus and break durations and select **Apply durations**.
4. Select **Start focus**. Pause and resume as needed. Reset restarts the current interval without clearing the completed-session count.
5. When the current interval finishes, start the next one manually. Completed focus intervals increase the counter; breaks do not.

All files needed to run the timer are included. The app makes no external requests, stores no personal data, and uses no third-party resources. It works offline.

## How it works

`timer.js` holds a small state machine with an injectable clock. A running interval is calculated against its absolute deadline rather than counting callback executions. When a backgrounded tab is allowed to execute again, the timer updates to the correct remaining time (or marks the interval complete). `ui.js` renders the state and connects accessible native form controls.

## Test

Run the logic tests with Node.js (18 or newer):

```sh
node --test test.js
```

For a browser smoke test, open `index.html`, configure a one-minute focus and break, start, pause, wait a few seconds, resume and reset. Start again, background the tab for at least one minute and return: the focus count should increase exactly once, and the next interval should be ready to start manually.

## Limitations

- Progress and session count exist only in the open tab. Refreshing or closing resets them.
- Browsers may suspend inactive tabs or the device may sleep. The elapsed timer corrects when execution resumes; there are no alarm or push notifications.
- The deadline is based on the device wall clock, so manually changing that clock can affect remaining time.
- Durations may be edited when the timer is ready (reset the interval to unlock editing).

## Project layout

- `index.html`: responsive interface and styles.
- `timer.js`: timer state machine.
- `ui.js`: browser controls and rendering.
- `test.js`: no-dependency tests of state transitions and clock behavior.

## License

MIT. See [LICENSE](LICENSE).
