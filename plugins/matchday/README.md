# Matchday Sports Scoreboard

Plugin ID: `com.whysignage.matchday`.

Matchday adds a live scoreboard to WhySignage for 14 sports. The operator desk runs in the authenticated Core console. Scores, timers, sport-specific fouls, cards, penalties, suspensions, service/possession indicators, live event callouts and referee alerts (such as VAR, TMO, Video Check, Instant Replay, Flag and Power Play), event information and sponsor graphics are updated on the assigned Web Player screens through Core. A match does not require the separate pilot, a companion service, or a third-party scores feed.

## Setup

1. Use Core 2.54.8 or later and WhySignage Web Player 2.32.3 or later.
2. Install Matchday from the signed Plugin Store catalogue and open the Matchday panel.
3. Create a match and select its sport. Choose a scoreboard template, team colours, logos and sponsor visibility.
4. Assign the paired Web Player screens. Create the scoreboard playlist, add it to a zone in your layout, and publish the layout to those screens.
5. Operate the match from the console. Use the same panel to revoke a screen when it no longer needs access.

The widget is read-only. Core verifies the signed package and the device assignment. The player supplies scoreboard snapshots and validated PNGs through a private channel in a sandbox without network access. The widget never receives device credentials. Live updates require an active connection between Core and the screens.

## License

This plugin is distributed under the [MIT License](../../LICENSE). See the [commercial licensing terms](../../COMMERCIAL-LICENSE.md) and [trademark policy](../../TRADEMARK.md) for the applicable WhySignage terms.

## Conditions of Use

- Self-Hosted installations can use the MIT-licensed package subject to its license.
- WhySignage Cloud use is subject to the applicable WhySignage Cloud service terms. Check compatibility before installing.
- The package is provided AS IS, without warranty. Operators are responsible for match data and for having the right to use the logos and sponsor material they upload.
