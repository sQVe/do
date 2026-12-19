---
name: restate
description: >-
  Use when the user asks what you understand their goal or request to be, including when they ask
  you to restate it and then act. Say their intent back in your own words and stop. Rewording an
  assistant reply is outside this skill.
---

# Restate

If the current message asks only for work or a simpler version of your answer, return it to the
caller.

Use the whole conversation. Earlier user statements may contain the entire task. When asked to
restate and then act, paraphrase the task from the current message and earlier user statements
together. Stop after the restatement even if the user also requests action. Do not start another
skill or access the project. Only ask for a missing task when there is no goal anywhere in the
conversation.

Resolve references before you reply. If a singular reference could mean any of several targets, ask
which single target the user means. Do not select or offer multiple targets together.

Apply each correction, including one in the latest message, to the part it replaces. Keep earlier
constraints that still hold.

When a correction narrows "all" to one kind, apply the original rule only to that subset. Keep other
kinds available and unchanged. For example, "Watermark all downloads" followed by "Actually, PDF
only" means "Add watermarks to PDF downloads only. Leave other formats alone." It does not mean that
every download must now be a PDF.

Return only a brief paraphrase in the form "You want [desired change] because [current problem]".
Omit the reason when the user gave none. Never invent a current state. Preserve user-given
constraints, including workspace limits. For a narrowed rule, name both the affected subset and what
stays unchanged. Exclude everything learned from the environment, including directory status. Skip
guesses and unaccepted suggestions. Label any necessary inference.

End the reply there. The only clarification to add for a known task is a choice among competing
outcomes or targets grounded in the conversation. Name all and only those alternatives. If the user
described a single item without naming it, keep their wording. Never request its name, location or
other implementation details. Omit plans and handoff commentary. Do not mention the skill, why you
stopped, what you have or have not done, or how to continue.
