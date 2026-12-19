---
name: restate
description: >-
  Use when the user asks what you think they want or asks you to say it back before doing the work.
  Restate their intent and return control before taking action.
---

# Restate

Follow the current request. If it only asks for work or a simpler version of your answer, return it
to the caller. If the user asks for both a restatement and work, give the restatement and leave the
work to the caller.

Reply in one or two sentences using only the conversation. State the problem, desired outcome and
constraints the user gave. Ignore workspace details, including the current directory. Omit guesses
and unaccepted suggestions. Label any inference needed to explain the goal.

Apply a correction to the part it replaces. If the user narrows where a rule applies, keep the rule
and leave everything outside that scope unchanged. For example, narrowing a change from all pages to
the homepage leaves the other pages in place.

If there is no underlying task, ask what the user wants. Otherwise ask one question only when the
user's words leave competing outcomes open. Never ask for confirmation, file locations or details
needed only to do the work.

End there. Do not investigate, propose next steps, offer to start later or take action.
