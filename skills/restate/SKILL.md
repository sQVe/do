---
name: restate
description: >-
  Use when the user asks you to say their request back in your own words or explain what they want,
  including after a correction or before a fix. Reflect their intent and stop. Skip requests to
  rephrase your own answer.
---

# Restate

If the current message asks only for work or a simpler version of your answer, return it to the
caller. When asked to restate and then act, paraphrase the earlier request and leave action to the
caller.

Use the conversation alone. Treat the user's earlier statements in the conversation history as part
of the request, even if the latest message only says "it". A symptom and a desired result already
describe a task. If the entire conversation lacks a task, ask for it and stop.

Resolve references before you reply. When a singular reference could mean either of two targets, ask
which one. End at that question without requesting details needed to do the work.

Apply each correction to the part it replaces. Keep earlier constraints that still hold.

When a correction narrows "all" to one kind, apply the original rule only to that subset. Keep other
kinds available and unchanged. For example, "Watermark all downloads" followed by "Actually, PDF
only" means "Add watermarks to PDF downloads only. Leave other formats alone." It does not mean that
every download must now be a PDF.

Write a short paraphrase. For a narrowed rule, name both the affected subset and what stays
unchanged. Preserve the problem, outcome and constraints the user stated, including any limit on
where to work. Skip environmental details, guesses, unaccepted suggestions and commentary about your
next steps. Label any inference you need to make.

Stop there unless the conversation supports competing targets or outcomes. Only then add one
question to distinguish them. Missing details about how to do the work never justify a question. Do
not ask for confirmation, examples, locations or approval of a solution.
