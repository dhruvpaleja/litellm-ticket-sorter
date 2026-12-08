// Made-up tickets written in the shapes LiteLLM's docs show. Not real customers.
export const SAMPLES = [
  {
    id: "t1", from: "Priya · fintech, Bengaluru", subject: "Getting 429s since this morning, is LiteLLM down?",
    text: `Our agents started failing around 09:40 IST. We didn't change anything.

{"error": {"message": "litellm.RateLimitError: RateLimitError: OpenAIException - Rate limit reached for gpt-4o in organization org-9f2 on tokens per min (TPM): Limit 30000, Used 29870, Requested 1420. LiteLLM Retried: 2 times, LiteLLM Max Retries: 2", "type": "throttling_error", "param": null, "code": "429"}}`,
  },
  {
    id: "t2", from: "Marc · SaaS, Berlin", subject: "Team can't call any model, error 422",
    text: `Whole growth team is blocked. Using litellm 1.74.3 behind our VPN.

{"error": {"message": "Budget has been exceeded! Team=growth-team Current cost: 500.12, Max budget: 500.0", "type": "budget_exceeded", "param": null, "code": "422"}}`,
  },
  {
    id: "t3", from: "Kenji · retail, Tokyo", subject: "Claude stopped working after the fallback config",
    text: `We added fallbacks last week. Now some requests fail with this:

{"error": {"message": "litellm.InternalServerError: InternalServerError: AnthropicException - Overloaded. Handle with litellm.InternalServerError. Received Model Group=claude-main\\nAvailable Model Group Fallbacks=['claude-backup']\\nError doing the fallback: litellm.ServiceUnavailableError: ServiceUnavailableError: AnthropicException - Overloaded. No fallback model group found for original model_group=claude-backup.", "type": null, "param": null, "code": "500"}}`,
  },
  {
    id: "t4", from: "Aisha · health, Dubai", subject: "403 on the new model",
    text: `We added gpt-4.1 to config.yaml and restarted. Old models work, new one doesn't.

{"error": {"message": "key not allowed to access model. This key can only access models=['gpt-4o', 'gpt-4o-mini']. Tried to access gpt-4.1", "type": "key_model_access_denied", "param": "model", "code": "403"}}`,
  },
  {
    id: "t5", from: "Tom · platform team, London", subject: "Gateway pods restarting every hour",
    text: `kubectl describe pod litellm-proxy-7d9f8c6b5-x2k4q -n ai
    Last State:     Terminated
      Reason:       OOMKilled
      Exit Code:    137
    Restart Count:  14
Image: ghcr.io/berriai/litellm:main-v1.74.3`,
  },
  {
    id: "t6", from: "Wei · edtech, Singapore", subject: "Azure model returns 500 on every call",
    text: `New Azure deployment, every request fails. Key works in the Azure portal.

{"error": {"message": "litellm.APIConnectionError: AzureException - Connection error.", "type": null, "param": null, "code": "500"}}
x-litellm-call-id: 019b2c4d-e5f6-7890-abcd-ef1234567890`,
  },
];
