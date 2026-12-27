# Fresh-eyes review

A review from a new chat, one that hasn't helped build the code, reads the repo the way a stranger or an employer
would and finds what a working session stops noticing. Do one at each milestone: before a big push, after a feature,
or every week or two.

## How

1. Start a new chat. Share `AGENTS.md` and the repo (or a zip of it).
2. Paste the prompt below.
3. Bring its list back to the working chat. Check each finding against the code, then put the real ones on the to-do
   list in `docs/LATER.md`, in order, with the plainest fix first.

## The prompt

> Please review this repo with fresh eyes, as an experienced engineer reading it for the first time. It's a
> learning project and a portfolio piece, so be honest and specific: name files, line counts and examples. Rank what
> you find by how much it matters. Cover:
>
> 1. **Privacy:** personal names, family, health or other personal details anywhere public: code, comments, docs,
>    mockups, test data.
> 2. **Comments:** do they say what the code does and why? Flag diary notes (dates, who said or tested what), stale
>    comments that no longer match the code, and commented-out code.
> 3. **Structure:** files doing too many jobs, very long files, and layers that reach into each other (the rules
>    should not import from the screens, the data layer or the test switches).
> 4. **Naming:** one name per thing, used the same way everywhere; names a newcomer would understand.
> 5. **Tests:** what's covered and what isn't, tests that test nothing, and missing edge cases.
> 6. **Accessibility:** real buttons and labels, focus order, keyboard use, screen reader text, tap sizes, contrast,
>    reduced motion.
> 7. **CSS:** one component's look spread over many files, the same class styled in several places, selectors
>    boosted just to win, colors outside the theme.
> 8. **Data:** saved data checked before use, old saves still read, and nothing lost when the shape changes.
> 9. **Dead weight:** unused files, exports, styles and leftover experiments.
> 10. **The docs:** does `AGENTS.md` match how the code actually works? Is anything out of date?
>
> End with the three changes that would most improve the repo for someone reading it to judge the author's work.

## The automatic checks

These run with every build, so a review can spend its time on judgment rather than on what a script can catch:

- `python3 tools/checks/privacy-check.py`: no personal names or family mentions in public files.
- `python3 tools/checks/comment-check.py`: no diary notes in code comments.
- `python3 tools/checks/css-check.py`: colors only in the theme, every brace closed.
- The unit tests, the type check and `tools/checks/func-check.js` (the app check, about 2.5 minutes).
