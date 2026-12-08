# LiteLLM ticket sorter

A job sample by Dhruv Paleja for LiteLLM's **Senior Support Engineer, EMEA and APAC** role. Not affiliated with LiteLLM or BerriAI.

Live: https://dhruvpaleja.github.io/litellm-ticket-sorter/

Paste an error body, a log line or `kubectl describe` output. The sorter:

1. says whose problem it is (provider, gateway, the customer's setup, or the request), using the quick rule from LiteLLM's *Diagnosing Errors* page (`<Provider>Exception` in the message = the provider);
2. matches one of 21 causes taken from the *Error Reference*, *Exception Mapping*, *Outage Troubleshooting* and *Fallbacks* docs;
3. reads the extras: retry counts, fallback chains, "No fallback model group found", errors that arrive mid-stream after a 200;
4. drafts a reply with steps and the doc link, and asks for the `x-litellm-call-id` / version when they're missing.

- `sorter/rules.js`: the causes, one object each
- `sorter/sort.js`: owner, facts, matching, reply
- `sorter/samples.js`: six made-up tickets
- `test/sort.test.js`: 11 tests (`npm test`)

Runs fully in the browser; nothing pasted leaves the page.
