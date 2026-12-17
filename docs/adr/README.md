# Architecture decision records

Record a choice when a future contributor might reasonably choose differently and needs to
understand the tradeoff. Keep instructions for performing a task in the skill that owns it.

## Index

- [0001: Start with skills only](./0001-start-with-skills-only.md)
- [0002: Let the user activate do](./0002-let-the-user-activate-do.md)

## Maintaining the records

1. Use the next unused number and a short name like `0003-short-name.md`. Copy the
   first record for its headings, date and status.
2. Describe the problem, the choice, what it costs and why the strongest alternative lost.
   Add a link above with the same number and title. Merging the change accepts the record.
3. Edit details in place when they change. If the choice reverses, write a new record that
   stands on its own. Move the old entry to Retired and remove its file. Record the last
   commit that still contains it.

## Retired

| ADR | Title | Replaced by | Last commit |
| --- | ----- | ----------- | ----------- |
