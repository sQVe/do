---
name: restate
description: >-
  Use when the user asks what you understand their goal or request to be, including before a fix.
  Say their intent back in your own words and stop. Rewording an assistant reply is outside this
  skill.
---

# Restate

If the current request is only to do work or simplify your answer, return it to the caller.

Use the whole conversation. When the latest request says "then fix it", paraphrase the problem and
desired result from the preceding user statements. Leave the fix to the caller. Only ask for a
missing task when there is no goal anywhere in the conversation.

Resolve references before you reply. When a singular reference could mean either of two targets, ask
which one. End at that question without requesting details needed to do the work.

Apply each correction to the part it replaces. Keep earlier constraints that still hold.

When a correction narrows "all" to one kind, apply the original rule only to that subset. Keep other
kinds available and unchanged. For example, "Watermark all downloads" followed by "Actually, PDF
only" means "Add watermarks to PDF downloads only. Leave other formats alone." It does not mean that
every download must now be a PDF.

Reply in one or two sentences. State the problem, desired outcome and user-given constraints. For a
narrowed rule, name both the affected subset and what stays unchanged. Include workspace limits the
user gave. Exclude everything learned from the environment, including directory status. Skip guesses
and unaccepted suggestions. Label any necessary inference.

End the reply there. The only clarification to add for a known task is a choice between two
plausible outcomes or targets grounded in the conversation. Name both in the question. If the user
described a single item without naming it, keep their wording. Never request its name, location or
other implementation details. Leave out plans and handoff commentary.
