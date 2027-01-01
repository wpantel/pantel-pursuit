# Pantel Pursuit

A trivia question picker: six categories, five difficulty levels, 4,000 questions in three sets: 1,700 general, 300 about Canada and 2,000 personalized. Built with Vite, React and TypeScript.

## Run it locally

Needs Node 22.12 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Where things are

- `src/data/questions.json`: the questions. Add one by copying a line and giving it a new, unique `id`. Don't change existing ids, because players' browsers use them to remember what they've seen.
  Set `region` to `canada` for questions about Canada, `personalized` for the family's favorite topics (music, musicals, French literature, U.S. history, food and more) and `world` for everything else.
  Leave out `choices` for an open answer. For multiple choice, add `"choices": ["A", "B", "C", "D"]`, with one matching `answer` exactly. For true or false, use `["True", "False"]`. An optional `note` is shown after the player picks.
  About 7% of the questions are multiple choice and 4% are true or false.
- `src/data/index.ts`: category names, wedge colors, difficulty levels and question sets.
- `src/lib/game.ts`: how the next question is chosen.
- `src/App.tsx` and `src/components/`: the screens.

Seen questions and settings are saved in the browser (`localStorage`), so they don't carry over between devices.

## Deploy to Vercel

Import the repository in Vercel. It detects Vite on its own: the build command is `npm run build` and the output folder is `dist`.
