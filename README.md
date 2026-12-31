# personal-exercises-for-kids

A web page with a 12-week home strength and balance plan for a child who does gymnastics. The child picks a week and gets everything for it: warm-ups, exercises with moving drawings, tests, and stars that a parent confirms.

![Parts of the page: the twelve weeks at the top and three exercises with drawings, amounts and tips](docs/page.png)

The goals are partly estimates. Where a goal comes from a study or a program for gymnasts, the page says so under "More". This is not medical or coaching advice, so show the goals to the child's coach first.

## What the page does

- **Weeks:** 12 weeks with three home sessions each, about 25 to 30 minutes with the warm-up. The amounts grow from week to week.
- **Drawings:** every exercise and warm-up move is drawn by code and moves. A button stops it, and people who ask their device for less motion get still pictures.
- **Tests:** in weeks 1, 4, 8 and 12. "Passed" moves the numbers up. "Not yet" keeps them until the next test.
- **Stars:** the child ticks the exercises and sends the session to a parent. A confirmed session earns 10 stars, a full week 10 more, and doing every test in a test week another 10.
- **Money:** 10 stars are worth C$1 until a parent changes it. "Paid" sets the balance to 0 and can be undone.
- **Devices:** every phone or tablet that opens the same private link shows the same stars. Taps made without internet are sent later.

The home sessions need a mat, a ball, a wall and a timer. Dumbbells are optional.

## What is saved, and who can see it

The page saves only these things, each as a small entry in a Cloud Firestore database in the owner's own Firebase project:

- ticks, test results, and sessions that were sent, confirmed or excused
- payments: the time, the sessions they cover, the stars and the amount
- what 10 stars are worth
- a check value for the PIN, not the PIN itself

It has no field for a name, an e-mail or any other personal detail. The browser keeps a copy so the page works without internet. The fonts come from Google Fonts.

**The private link** ends in a long random word, and that word is the only key to the data. It can't be listed and is too long to guess. But anyone who has the link can see and change everything the page can, so keep it in the family. The plain address without the word shows the plan and saves nothing.

**The PIN** only keeps a child from tapping in the parent area. It is not real security, so don't use the PIN of a phone or a bank card.

Neither the private link nor the PIN is in this repository, and neither should ever be added to it.

## Build and test

You need Node.js 22 or newer, and Java 25 or newer for Firebase's test server.

```
npm ci
npm run build
npm test
```

`npm run build` joins the files in `src/` into `site/`, the folder that gets published. `npm test` checks:

- every drawing and text of every week and day
- the whole flow on stand-in phones with Firebase's test server: ticks, tests, confirming, paying, undoing, no internet, wrong links
- the save rules: what they let through and what they refuse
- the setup and publishing steps, with stand-ins for Google's tools

| Folder or file | What it holds |
| --- | --- |
| `src/plan.js` | the exercises, amounts, tests and texts |
| `src/moves.js`, `src/rig.js` | the poses and the figure that is drawn |
| `src/logic.js`, `src/store.js`, `src/online.js` | the rules for amounts and stars, and saving |
| `src/app.js`, `src/parent.js`, `src/template.html` | the page and the parent area |
| `cloud/` | the save rules, the setup and the publishing |
