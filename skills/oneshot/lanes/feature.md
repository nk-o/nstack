# Feature

1. **Ground.** Read the code the feature touches and its existing patterns. When decisions are
   open that the code does not settle, run `brainstorm` and take its recommended options per
   **Decisions** in `using-nstack`. When it shows the work needs more than one pull request,
   switch to [plan.md](plan.md).
2. **Requirements and worst cases.** Write them per step 2 of the skill. For each screen,
   endpoint, job, or command the feature adds or changes, pick the worst cases now from
   `break-it`'s UI or API cases, and the properties from `model-check` for each control or
   flow with states. A surface that does not exist yet takes its boundary from the data it
   will show: the longest value a field admits, zero items, many items.
3. **Pin.** The existing callers, screens, and stored shapes the feature reaches, captured on
   the base. For an existing screen whose look the feature changes, the Before screenshot at
   the widths you will check.
4. **Design the screen.** When the feature adds or reshapes a screen, load `design-context`
   and `frontend-design`, find the duplicates of each reworked element, and reuse the
   product's components and tokens.
5. **Build.** The smallest change that meets every requirement. Settle silence in the request
   with a `decided:` line. For more than about ten steps, keep the plan (step 3 of the skill)
   and build with `implement` when a `spec` folder exists.
6. **Stored data.** A migration or a new stored field follows
   [../references/production.md](../references/production.md).

Then [../references/checks.md](../references/checks.md).
