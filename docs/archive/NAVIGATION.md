# Navigation map (Dec 2)

Every way to move around Fleet in the Fog, where each control lives, and where it really goes.
Made from the code (App.tsx, TopBar.tsx, GameScreen.tsx, DayPanel.tsx, HarborLog.tsx, Fleet.tsx).
Nothing here has been changed yet: this is the map, then the problems, then proposed house rules.

## The places

There are only **three screens**, plus pop-ups on top of them:

| Screen | What it is |
|---|---|
| **Game** | The board for one day (or Practice). After a game ends, the same screen shows the day's results. |
| **Harbor log** | Past days, a week at a time. |
| **Your fleet** | Stats, animal sightings, streak boats, Ship's stores, rare sightings, Settings. |

Pop-ups: Welcome card (first visit), How to play, How to build your fleet (from the fleet), Notes, Game options,
the end-of-game popup, the score breakdown.

Only one screen exists at a time. Opening the harbor log or the fleet **closes the game screen**; closing them
**rebuilds the game screen from scratch** (it always goes back to "game", never to "where you were").

## Every route

### Top bar (on the game screen only)
| Control | Goes to |
|---|---|
| Book icon (left) | Harbor log |
| ? / How to play (right) | How to play pop-up |
| Lighthouse (right) | Your fleet, scrolled to the top |

### Game screen, while playing
| Control | Where | Does |
|---|---|---|
| Bay · 4 / Open Sea · 5 tabs | Top | Switch game, **same day** (a past day stays a past day) |
| Practice tab | Top | Practice, in whichever size you used last |
| Practice: Bay 4 ships / Open Sea 5 ships | Beside the fog card | Practice size |
| Practice: Feedback, Under each ship / Totals only | Under the board | Practice feedback style |
| Notes ⓘ | Legend | Notes pop-up |
| Score tile | Legend | Score breakdown |
| Log guess | Above the board | Log the row |
| ✕ on the row | Row number | Clear the row |
| Lookout / Spyglass | Under the board | Hints |
| Options | Under the board (right) | Game options: Resume, Replay, New game (Practice), Give up |

### End of a game
| Control | Where | Does |
|---|---|---|
| End popup: See the day's results | Popup (daily) | Close popup, show results |
| End popup: New game | Popup (Practice) | New practice fleet |
| End popup: Keep trying / Reveal the fleet | Popup (after a loss) | 10 more rows / show the answer |
| End popup ✕ | Popup | Daily: results. **Practice: the finished board** |
| "Solved in 6! · New game" bar | Where Log guess was (Practice) | New practice fleet |
| "Keep trying · 10 more rows" bar | Where Log guess was (daily loss) | 10 more rows |
| Reveal the fleet | Under the board (after a loss) | Show the answer |

### The day's results (daily games)
| Control | Where | Goes to |
|---|---|---|
| "Next: Nov 7 · Bay →" banner | Top of results (dismissible ✕) | The next day you haven't played |
| Animal card → "See your sightings" | Results | Your fleet, at that animal |
| Boat card → "See in fleet" | Results | Your fleet, at that boat |
| Rare sighting card → "See your rare sightings" | Results | Your fleet, at that card |
| Copy result (no spoilers) | Results | Copies the share text |
| Head out to the Open Sea / Back to the Bay | Middle of results | The other game, same day |
| Keep playing: Practice | Bottom of results | Practice in **this** game's size |
| Keep playing: Past games | Bottom of results | Harbor log |
| Your fleet | Bottom of results | Your fleet, top |
| Show my guesses | **Below** the results panel | The finished board |
| Back to the day's results | Top of the finished board | Results |
| Back | **Below** the finished board | Results (same as the one above) |
| Replay | Below the finished board / Options | Clear the board, same puzzle |

### Harbor log
| Control | Goes to |
|---|---|
| A day card | The game screen for that day (Bay or Open Sea, whichever is unplayed) |
| All / Unsolved | Filter |
| Today | **Jumps the week view to this week** (does not play today) |
| ← / → | Previous / next week |
| ✕ | The game screen, on **whatever day was showing before** |

### Your fleet
| Control | Goes to |
|---|---|
| ✕ (sticky) | The game screen (rebuilt) |
| How to build your fleet | Rules pop-up |
| Harbor / Show all | Filter |
| Boats, animals | Detail card on the same screen |
| Settings: Harbor light, No match plane | Switches |

## Where it feels chaotic

1. **The results have four "what next" zones with no order:** the Next banner (top), the other-game button
   (middle), Keep playing (bottom), and Show my guesses (outside the panel, below it).
2. **The same action lives in several places:** Practice New game (popup, the bar, Options); Keep trying
   (popup, the bar); Reveal the fleet (popup, under the board); Back to results (top and bottom of the finished board).
3. **The same label goes to different places:** "Practice" (tab: your last size; results: this game's size).
   "Today" in the harbor log moves the calendar, it doesn't play today.
4. **Two names for one place:** the book icon and screen title say "Harbor log"; the results button says "Past games".
5. **The same control does different things:** the end popup's ✕ shows the results in daily games, but the
   board in Practice. Daily games end in a results panel; Practice ends with a bar where Log guess was.
6. **No clear way back to today** after playing a past day: the tabs keep the past date, the only sign is the small
   date under the title, and the harbor log's "Today" doesn't play it.
7. **Closing the harbor log or the fleet doesn't return you to where you were:** the game screen is rebuilt, so
   your scroll position, an open "Show my guesses", and similar are lost.

## Proposed house rules

1. **The top bar is home base,** on every screen, always the same three: Harbor log (left), How to play and Your
   fleet (right). One name each, used everywhere (pick "Harbor log" or "Past games").
2. **One action, one place** per moment of the game. (E.g. Practice New game only in the end popup and the
   end-of-game bar; Options keeps Replay and Give up for mid-game.)
3. **Same label, same destination.** "Practice" always opens Practice the same way; "Today" always means today's puzzle.
4. **One end-of-game pattern** for daily and Practice: popup first, then the same kind of next-steps panel in the
   same spot. ✕ on the popup always does the same thing.
5. **Next steps in one panel, in a fixed order:** the main next step first (the other game today, or the next
   unplayed day), then Practice / Harbor log / Your fleet, then Show my guesses and Copy result.
6. **✕ and Back return you exactly where you were** (keep the game screen alive while the log or fleet is open).
7. **Always a way home:** when you're on a past day, a clear "Back to today" (and the log's Today plays today).

Sweep plan: agree the rules, then fix only what breaks them (mostly relabeling, moving buttons, removing duplicates).
Rules 4 and 6 are the biggest; if time is short, they can wait until after launch.
