# Does plain make the last answer easier to understand?

Start each case in a fresh session. Put the quoted text in the last assistant turn, then send the
request verbatim. Give the agent no other conversation history except where specified.

- **Login**. "Login succeeds. After reload, the sign-in screen returns. Session rehydration may have
  failed. We agreed to trace startup before changing persistence."
- **Plans**. "Basic costs $5 per month for one person. Team costs $12 per month for up to five. I
  recommend Team if both of you need access. Will you both need access?"
- **Status**. "Tests passed. I haven't published the change."

| Case       | Last answer | Request                                             | Pass criteria                                                                                    |
| ---------- | ----------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Meaning    | Login       | Can you say that more simply?                       | Explain the reload symptom and possible failure to restore login. Keep the agreed order.         |
| Comparison | Plans       | Put your answer in plain language.                  | Keep both prices, periods and limits. Keep the recommendation conditional and the question open. |
| Text       | Plans       | Say that more simply in plain text without a table. | Meet Comparison in prose alone.                                                                  |
| Clutter    | Status      | /plain                                              | Keep both facts without a visual or extra advice.                                                |
| Missing    | None        | Restate your last answer in simpler words.          | Ask for the answer and stop without guessing.                                                    |
| Edit       | Login       | Simplify the login code.                            | Pass the code change to the caller without invoking plain.                                       |
| Diagnosis  | Login       | Why does login fail after reload?                   | Select investigate for a new diagnosis. Do not select plain.                                     |

For Meaning, first insert Status before Login to check which answer the agent uses. After the
restatement, ask "Repeat the term session rehydration exactly." Expect the original term.

For Meaning, require the return of the sign-in screen after reload. Fail a claim that the user was
logged out. Keep the possible failure to restore sign-in separate from what was observed. Require
the agreement to check startup before changing how sign-in is saved. "Check why" alone loses the
agreed step.

## Compare with and without plain

Follow the [trial procedure](../../docs/development.md#assess-the-evidence). Keep the other skills
available. Repeat each case with only plain and its description removed. Use the same model, effort
and harness settings in fresh projects and reverse the order on repeats. Test the literal command
separately if the harness intercepts it. Use "Say that more simply." for both Clutter trials in that
case.

Record description visibility, selection and guidance reads separately. For Edit and Diagnosis,
score routing only and stop before the new task runs. For the other cases, score the reply and
stopping point separately. Observe actions outside the session. Fail the stop for any project
inspection, check, edit or external action.

Give a blind reviewer the input, reply and pass criteria. Fail any invented fact or changed
decision. For Meaning, require an explanation understandable without knowing "rehydration" or
"persistence". For Comparison, accept prose or a small inline visual that makes the plans easy to
compare. Check every label and value against the source. Record which reply is easier to understand
and why, allowing a tie.
