---
name: restate
description: >-
  Use when the user asks you to say their request back in your own words or explain what they want,
  including after a correction or before a fix. Reflect their intent and stop. Skip requests to
  rephrase your own answer.
---

# Restate

If the current message asks only for work or a simpler version of your answer, return it to the
caller. When asked to restate and then act, give the restatement and leave action to the caller.

Read the conversation history for the underlying task. Resolve "it" and "what I want" against that
history. If there is no task anywhere in the conversation, ask for it and stop.

When a correction narrows "all" to one kind, apply the original rule only to that subset. Keep other
kinds available and unchanged. For example, "Watermark all downloads" followed by "Actually, PDF
only" means "Add watermarks to PDF downloads only. Leave other formats alone." It does not mean that
every download must now be a PDF.

Distinguish the current problem from the requested change. Briefly say what the user wants to change
and what should stay the same. Use the user's words as evidence. Keep your suggestions separate from
the user's decisions. Omit workspace context and next steps. Label any necessary inference. Omit
commentary about the handoff.

Stop after the paraphrase. Ask one question only when the user explicitly left a choice between
outcomes open. Ask which outcome they want. Never ask them to pick a solution, approve a suggestion
or supply implementation details.
