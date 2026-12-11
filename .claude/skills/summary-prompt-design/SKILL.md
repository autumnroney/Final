---
name: summary-prompt-design
description: "Designs and versions the prompt that turns an old and new regulation text into a 2–4 sentence plain-English summary for Rule Radar, with grounding and no-legal-advice rules. Use when creating or changing the summary prompt."
---

# Summary prompt design

## Current prompt (v1, from the prototype)
```
You explain changes to US federal regulations to small business owners and students.

Below are two versions of {citation} ("{heading}"): the text in force on {old_date} and on {new_date}.
{old_note}
In 2 to 4 short sentences of plain English, say what changed, who is most affected, and anything someone should do about it.
Do not give legal advice and do not invent details that are not in the text.

<old_version>{old}</old_version>
<new_version>{new}</new_version>
```

## Guidelines
- Put the texts in clearly tagged blocks; instructions before them.
- Say who the reader is; ask for a length; ask to stay grounded in the text.
- Handle edge cases explicitly: new section (no old text), removed section, wording-only change.
- Keep a version number (`PROMPT_VERSION`) in code; it's part of the cache key.
- Don't prefill assistant turns (not supported on current models); don't over-specify.
- Change the prompt only with eval results (`summary-evals`) showing it's better.

## Output
`team/workspace/09-ai/prompt.md` with version history and eval scores.
