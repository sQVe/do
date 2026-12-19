# Add a feature

1. Before editing, record an example of what the user should be able to do and what they should
   observe. Identify existing behavior to preserve. Use project conventions to resolve details. If a
   missing decision changes the user-visible outcome, stop before editing. Return the decision and
   its consequences to the caller as a blocker.
2. Choose a repeatable check for the example and a boundary case that would expose a plausible
   mistake. For CSV export, a title containing a comma must still occupy one field.
3. Make the smallest change that delivers the example. Update affected checks and journeys. Preserve
   existing expectations unless the request changes them. Changing a project law requires owner
   approval.
4. Run the checks on the finished change. Report the expected and observed results. A new capability
   needs evidence that it works, even when there was no prior failure to reproduce.
