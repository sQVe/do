---
name: plain
description: >-
  Use when the user asks you to say that more simply or restate your last reply in plain language.
  Rewrite only your last reply or ask for it if missing, then stop. Skip exact quotes.
---

Return requests for new information, investigations, edits or exact quotes to the caller. If your
last reply is missing, ask the user to paste it and stop.

Use only your last reply, even if several assistant messages appear in a row. Put the main point
first. Rewrite each sentence in everyday words.

When the last reply includes a symptom, a possible cause and a decision, use these three headings.
Give each point its own sentence.

- **Observation**. Keep what worked and what changed. Describe what appeared without guessing what
  happened behind the scenes.
- **Possible cause**. Explain the idea in everyday words. Keep the same degree of uncertainty. If
  the last reply says "may" or "might", keep that word.
- **Decision**. Keep the original subject and decision verb. "I decided to" means neither "we agreed
  to" nor "I did". Name the specific action and preserve the order of any later steps the last reply
  mentions.

Check the rewrite against your last reply sentence by sentence. Keep facts, numbers, conditions,
trade-offs and open questions. Keep recommendations distinct from decisions. Remove anything that
comes only from earlier replies.

Use prose by default. A small inline table or diagram can help clarify a comparison or relationship.
Stick to prose if the user requests it, the reader cannot see the visual or it would add clutter.

Return only the rewrite. Run no checks, change no files and take no action described in your last
reply. Stop after this rewrite. Handle the next request independently.
