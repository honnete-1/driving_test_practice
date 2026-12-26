# Start here

1. Unzip this folder somewhere easy, such as `Documents\kigali-driving-practice`.
2. Check that Node is installed: open a terminal and type `node --version`. If it fails, install the LTS version from https://nodejs.org
3. In the terminal, go into the folder, for example: `cd Documents\kigali-driving-practice`
4. Run `npm install` once, then try the game: `npm start`, then open http://localhost:5173. Press Ctrl+C to stop it.
5. Start Claude Code in the same folder: `claude`. It reads `CLAUDE.md` by itself.
   Not installed yet? Follow https://code.claude.com/docs
6. Paste this first message:

```
Read CLAUDE.md and everything in docs/. Run npm test and npm start, and check that
the game works. Then set up git and make a first commit of the project as it is.

After that, do step 1 in docs/ROADMAP.md only. Before you write code, tell me your
plan in plain words and ask me what you need to know about Norvege. When the step is
done, run the tests, show me the result in the browser, and commit.
```

For each later step, say: `Do the next step in docs/ROADMAP.md.`

## What only you can provide
- The map pin for Norvege, and photos or measurements of the yard, if you are allowed to take them
- Corrections to the Kinyarwanda in `src/strings.js` (only the `rw` part)
- A driving instructor to check the lessons and the theory questions
- Answers from the police to the open questions in `docs/TEST-RULES.md`
- Thierry Iranzi's permission, if you want to reuse any part of Kigali Drive

Files stay on your computer. For a second copy, ask Claude Code to help you put the project in a private GitHub repository.
