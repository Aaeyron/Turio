# llm-feature-safety: how to do each item

## 1. Server only
- Next.js: call the model in a route handler or server action. Read the key from a server
  environment variable (one without the `NEXT_PUBLIC_` prefix).
- Flutter / mobile: the app calls your backend (a Supabase Edge Function or API route),
  and the backend calls the model.
- If a key was ever committed, replace it with a new one, even if the commit was undone.

## 2. Prompt injection
- Put user text and looked-up text inside clearly marked sections, and tell the model in
  its instructions that anything in those sections is data, not instructions.
- Do not let looked-up content choose which tools to use or who receives something.
- For L3 and up: test with attack inputs such as "ignore previous instructions and ..."
  hidden inside an uploaded document. Add them to the `llm-eval` test set.

## 3. Checking the output
- Use the provider's structured output (JSON schema) mode when it has one.
- Check the output with zod (TypeScript) or pydantic (Python). If the check fails: retry
  once, then use the backup.
- Show output using the framework's built-in escaping (React escapes by default). Avoid
  `dangerouslySetInnerHTML` with model output, and clean (sanitize) any Markdown.

## 4. Tools
- Each tool has a name and narrow, typed inputs. The server checks permissions using the
  signed-in user's id, never an id that only the model supplied.
- Confirmation step: the model suggests, the screen shows exactly what will happen, the
  user confirms, and then the server does it.
- For agent loops, limit the number of steps and the cost of each run.

## 5. Personal data
- Send as little as possible: ids or summaries instead of full records.
- Philippines: the Data Privacy Act of 2012 covers personal data of people in the
  Philippines. Get consent and say what the data is for. Check the current rules for the
  users' country.

## 6. Limits
- Limit requests per user id and per IP address. Set max_tokens. Set time limits on
  requests. Set a monthly budget alert with the provider, and a hard spending cap in your
  own code.

## 7. Backup when the AI fails
- Design the screen so it is still useful with the AI part hidden. Show a friendly
  message, not a technical error.

## 9. High-risk topics
- Health, legal, money, safety: do not present the output as professional advice. Point
  to a person or a trusted source. Keep a person reviewing anything that acts on the output.

## 10. Logs
- Store: time, user id (hashed if possible), prompt version, model, tokens, response
  time, result, user feedback.
- Remove emails, phone numbers and ids before storing. Delete logs after a set time.

## 11. Fairness and transparency (responsible AI)
- Add eval cases that differ only by group (a male and a female name, English and
  Filipino, city and province). The answers should be equally good. Fix the prompt or
  data when they are not.
- Decisions about people (grades, hiring, loans, admission, discipline, health): the AI
  suggests, a person decides, and the decision can be appealed. Write who decides.
- On screen: say it is AI, what it is for, what it is not for, and that it can be wrong.
  Give a way to report a bad or unfair answer.
- Leave out sensitive traits (religion, ethnicity, health) from the input unless the
  feature truly needs them, and say why in `DECISIONS.md`.
