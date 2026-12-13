# WhySignage Matchday · local pilot

A tablet control desk and a read-only scoreboard for local basketball, futsal, tennis, padel, football, volleyball, handball, baseball, rugby union, ice hockey, table tennis, badminton, American football and water polo matches. The pilot runs as a standalone web companion (Node 24, no third-party packages), not as an installable Plugin Store release. No external API, CDN, streaming service or account required.

## Run locally

```sh
export MATCHDAY_TOKEN="$(openssl rand -hex 32)"
MATCHDAY_DEMO=1 node server.mjs
```

Open `http://127.0.0.1:8724/` for the desk and `http://127.0.0.1:8724/display` for the scoreboard. Enter the token into the desk from the terminal that launched it. The demo has fictional teams and its own data directory. Omit `MATCHDAY_DEMO` for a new real match. Choose a separate writable `MATCHDAY_DATA` directory per venue; only run one process against it and back it up. Set `PORT` to change the local port.

## Use it

- Choose **Tempo, periodi e nuova partita**, pick a sport and set the duration for your competition. The operator controls the clock, scores, team fouls, timeouts, resets of the shot clock (basket), and period transitions. Operators may correct the last score, foul or timeout count independently of the clock. Extra periods need a tie and confirmation; use the time correction for nonstandard durations. It is not a certified officiating console. The pilot has no player fouls, card management, horns, team rotation, time-out enforcement or hardware scoreboard control.
- **Tennis and padel** have a separate point-by-point desk. They advance games and sets automatically, show completed set results and display tie-break points. Choose advantages or a deciding point, or Star Point in padel. Choose a regular final set, a final set with a tie-break to 10 at 6–6, or a match tie-break to 10 instead of the deciding set. The latest point can be undone even if it ended the match. The desk does not track the serving player or automate player changes. Choose the tournament format before play. [ITF rules](https://www.itftennis.com/media/7221/2026-rules-of-tennis-english.pdf) · [FIP rules](https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel.pdf).
- **Football (11-a-side):** elapsed time per half, announced added time, cards, optional extra time and penalty shoot-outs (alternating kicks, early win when uncatchable, then equal-turn sudden death). The operator ends each half and follows the referee’s announced recovery time. [IFAB Laws of the Game](https://www.theifab.com/laws/latest/).
- **Volleyball:** rally points, timeouts, best-of-three or best-of-five, set history, and a deciding set to 15. [FIVB Rules](https://www.fivb.com/volleyball/the-game/official-volleyball-rules/).
- **Indoor handball:** goals, halves, team timeouts and visible two-minute suspensions that stop with game time and carry to the next half. [IHF Rules](https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf).
- **Baseball:** selectable innings, top/bottom, runs, ball/strike/out counts, manual occupied bases, extra innings and walk-offs. Record the scorer’s decisions: the board does not infer a walk, dropped third strike, runner advancement, automatic extra-inning runner, or a suspended game from the count. [MLB regulation game](https://www.mlb.com/glossary/rules/regulation-game).
- **Rugby union (15-a-side):** timed halves, try, conversion with explicit outcome, penalty try, penalty goal and drop goal; cautions with a ten-minute game-time counter. [World Rugby Law 8](https://passport.world.rugby/laws-of-the-game/laws-by-number/8-scoring).
- **Ice hockey:** periods, goals and visible minor/major penalty timers. The operator ends eligible minor penalties on the officials’ signal, rather than automatically applying all power-play, delayed or coincidental-penalty rules. Use the competition’s rules for overtime; a hockey-specific shoot-out is not implemented. [IIHF timing](https://test.rulebook.iihf.com/documents/rule-book-2026-27/77) · [IIHF minor penalties](https://test.rulebook.iihf.com/documents/rule-book-2026-27/16).
- **Table tennis:** points to 11 by two, best-of-three/five/seven, game history and serving side. The individual doubles service order and expedite system are not tracked. [ITTF rules and statutes](https://www.ittf.com/statutes/).
- **Badminton:** best-of-three, rally winner serves, game history. Choose 21 points (cap 30) or 15 points (cap 21) according to the event; never silently convert an ongoing match. [BWF statutes, Laws of Badminton](https://corporate.bwfbadminton.com/statutes/).
- **American football:** quarters, touchdown/try, field goal and safety; manual possession/down/distance, timeouts and independent 25/40 second play clock. The operator follows officials on clock restarts, resets, overtime and possession. [NFL Rules](https://operations.nfl.com/rules-officiating/2026-nfl-rulebook).
- **Water polo:** four eight-minute periods, goals and timeouts, adjustable possession/exclusion times with 28/18/18 second defaults, controlled short-clock restart, early re-entry on officials’ signal, and penalty shootout. Enter numerical settings for the competition before play. [World Aquatics regulations, Part Six](https://www.worldaquatics.com/rules/competition-regulations).
- Under **Grafica**, choose **Arena**, **Essenziale** or **Compatto**. Enter team/event names, colors, and local logos. The preview changes immediately; the external display changes only after **Applica grafica**. Colors must retain readable contrast. Sponsor graphics stay in their own band and can be hidden or shown only when the game clock is stopped.
- State lives on the venue computer. Displays derive the countdown from that state, freeze with a visible warning if the local service is lost, and resync on reconnect. An Internet outage does not stop a working venue LAN. A competition interruption still requires an operator decision; after a service restart the clock follows its last start/pause, not an automatic pause.

## Connect a WhySignage display for a controlled trial

1. Keep the service on loopback; configure a venue-only HTTPS reverse proxy that preserves the client-facing `Host`, sets an adequate request-body limit (at least 1,010,000 bytes), and can be reached by your tablet and screens. Set `MATCHDAY_ORIGIN` to the exact operator origin (e.g. `https://matchday.example.test`) with no trailing slash. Do not put the desk or scoreboard on a public listener. An external read-only URL intentionally reveals the current score/assets; use a private LAN or managed network.
2. Open `https://<matchday-host>/display` directly on a display for the first check. For a WhySignage Web zone use that same read-only HTTPS URL, not the operator URL. If the player embeds screens in a browser iframe, set `MATCHDAY_FRAME_ORIGINS` to the exact trusted **player** origin(s), comma-separated. The desk remains unembeddable. Add/update the zone on a test playlist only; check the target player's private-network, embed and HTTPS settings. Never relax player browser security controls to admit mixed content.
3. Before any real use, test with a tablet plus two physical screens on the chosen venue network; confirm periods, sponsor visibility, longest team names, screen-loss indication and reconnection. Until those checks are done, use an existing venue clock as the official clock. The local browser trial is not a certification of a specific player, TV or LED controller.

## Tests

`node --test match.test.mjs`

Runs disposable state directories and localhost HTTP endpoints, without real accounts or devices.
