# Architecture decision records

Each ADR records one decision and why it matters. Give independently reversible choices
separate records, even when they arise in the same discussion.

## Index

- [0001: Start with skills only](./0001-start-with-skills-only.md)
- [0002: Let the user activate `do`](./0002-let-the-user-activate-do.md)
- [0003: Load guidance by task](./0003-load-guidance-by-task.md)
- [0004: Choose a playbook by the requested outcome](./0004-choose-a-playbook-by-outcome.md)
- [0005: Share a principle when a second playbook needs it](./0005-share-recurring-principles.md)

## Open questions

These are topics for discussion. Remove each question when settled and record the
decision above if it has a lasting tradeoff.

- **Activation.** Does `do` stay active for follow-ups after the host compacts a conversation?
  Try a conversation that starts with an investigation and continues with a request to fix it.
- **Playbooks.** Which tasks need distinct playbooks? Start by comparing the first action
  and stopping point for an investigation, a bug fix and a feature request.
- **Delivery.** Should a request to fix a bug end with a verified local change, a published
  PR or passing CI? What extra work should require an explicit request?
- **Verification.** When does a repeatable check of the affected behavior suffice, and
  when should another agent independently review or exercise the change?

## Maintaining the records

1. Copy the [ADR template](./TEMPLATE.md) to `NNNN-short-name.md` using the next unused number.
2. Fill in the record and add a link above with the same number and title. Merging the change
   accepts the record.
3. Edit details in place when they change. If the choice reverses, write a new record that
   stands on its own. Move the old entry to Retired and remove its file. Record the last
   commit that still contains it.

## Retired

| ADR | Title | Replaced by | Last commit |
| --- | ----- | ----------- | ----------- |
