---
name: project-account
description: Use when the user wants a plain, client-facing account of how a project or process was done, such as a data reconciliation, migration, audit, cleanup, or analysis, written as numbered steps from top to bottom that show the method and the reasoning behind it rather than the tools or the history of attempts.
---

# Project account

A project account tells the client what was done, in what order, and why each step makes the result trustworthy. The reader is the client: they judge the method and use the result. They don't care which tools, models or scripts did the work, or how many tries it took.

## Shape

```
# <Client> <project>, <period>

**The ask:** <one or two sentences, in the client's terms>.

<One line on access and safety, e.g. read-only, nothing sent to anyone.>

## What we did, step by step

1. **<Verb in past tense, the step's name>.** <What was done, on what, with real counts.>
2. ...
N. **<Final build or delivery>.** <Why it can be repeated or trusted.>

## What you get
## What can be used now
## What we still need from you
```

Add caveats as a short bold-led paragraph under the section they affect.

## Rules for the steps

- **One step per action, in the order a careful person would do the work.** Usually: collect the inputs, process them, add each independent source, apply the rules, decide what is left, look for missing evidence, check, and build the final result.
- **Give each kind of source its own step** (e.g. the bank statements, the ledgers), each with one line on why it matters.
- **Lead with the action in bold, then the facts:** scope, dates, counts, names.
- **Give the principle, not the mechanism.** Write "each file was matched by its exact content, so a file sent several times was read once", not "we hashed attachments". Write "where two sources disagree, the more reliable one wins", then give the order.
- **List fixed rules as a numbered sub-list** under one step, each starting with its name in bold.
- **Don't name tools, AI, models, scripts or costs.** Write "read", "checked", "an independent reviewer". Leave them out unless the client asked about them.
- **Present the final method once, as if it had always been run that way.** Closed loops stay out of the account:
  - audit rounds and their fix counts;
  - a review queue that was built and then cleared;
  - a source that arrived late (fold it into the step it belongs to);
  - errors that were found and fixed internally.

  Describe the check as a step ("checked independently against the sources; everything it raised was settled before the final build").
- **Use only final figures,** taken from the delivered output. Drop any number that only described an intermediate state.

## Honesty limits

Leaving out the history is fine; misstating the method is not.

- Every sentence must be true of what was actually done. Don't claim a check, a source or a guarantee that didn't happen.
- Keep visible anything the client must act on or that changes how they read the numbers: open questions, provisional figures, assumptions, sources that may overstate or understate.
- If a past error already reached the client, such as a figure they were sent, say what changed.

## Endings

- **What you get:** the files and their parts, one line each, with counts.
- **What can be used now:** split by how ready each item is, and name any notes to read first.
- **What we still need from you:** a numbered list of the inputs that would close the remaining gaps. Lead with the most valuable one.

## Before handing it over

- Check every count, name and amount against the delivered files.
- Read the account as the client would. Cut any step that only makes sense if you know the history.
- Search the text for tool, model and "AI" mentions and remove them.
- Pair with the `writing` workflow, and run `unslop` on the final text.
