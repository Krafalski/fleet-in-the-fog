# Working together: how the designer likes to work

How the designer likes to build things with an AI. It's written down so the next project, whatever it is, starts here instead
of finding it all out again. Nothing in here is specific to this game.

## Pace and process
- **Slow and steady beats fast.** One step, check it, check in, then the next. "Laser focus, test test test,
  check check check."
- **Don't jump ahead.** Do the step that was asked for. Name the next step, but don't start it.
- **Plan before building** anything big: a written map or plan first (like DATA-MODEL.md), agreed on, then code.
- **Structure first, looks last.** HTML skeleton → behavior → data → CSS.
  Don't mix layers in one step.
- **She tests by hand on real devices with a second tester.** Leave room for that: nothing goes live until it has
  been tested for a while.
- **Check in at natural stopping points**, with a short summary: what changed, what was checked, what's next.

## Quality bar
- **Would a senior dev or a professor nod at it?** That's the standard. She asks for honest code reviews, including
  of the AI's own work.
- **Best practices over shortcuts**, explained in plain words so she can defend each choice.
- **Comments are professional:** what the code does and why. No anecdotes (who said what, who tested it, which day)
  unless that's the only way to explain it. No names or family in anything public.
- **Accessibility is not optional:** real buttons, labels, focus order, screen reader announcements, real tap sizes.
- **Tests that prove it works**, plus a functional check of every screen after every change.
- **CSS the way she likes it** (Dec 18): no BEM (too verbose, a class on everything). A few well-named component
  classes, nesting inside them, base styles for plain elements, and themes that only swap a small set of variables.
  Big changes go on their own branch, controlled, and checked pixel by pixel against a baseline.

## Communication
- **Lead with the answer.** Short, clear, no filler. She often reads on her phone.
- **Plain, positive words**, with one name per thing. If something has three names, pick one.
- **Say what you didn't do** and why, and point out risks plainly. Don't bury them.
- **Small changes:** give her code to paste herself. **Big batches:** a full zip and a change note.
- **When she says stop, or "hold on", stop** and do exactly what she asked. Don't add extra.

## Things she knows well (don't over-explain)
Web development (HTML, CSS, JavaScript, React), SQL, teaching and curriculum design, and accessibility. Explain the
newer or deeper parts (TypeScript patterns, architecture, data migrations, servers) in plain language. She wants to learn them, not just
receive them.

## Boundaries
- **Production is sacred.** Never change the live version without an explicit yes.
- **Keep her personal accounts and identities private and separate** from project accounts. Don't put names or
  usernames in code, commits or public docs.
- **Keep a sustainable pace:** good stopping points and a reminder to take a break on long days are welcome.

## Tools and habits that worked here
- An `AGENTS.md` in each repo with the ground rules, the checks and a glossary.
- A `docs/` folder with an index. Old notes are archived, not deleted, so the story of the build is kept.
- A data model written before the data code.
- Functional checks that find things by role and label, the way a screen reader does.
