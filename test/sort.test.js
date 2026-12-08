import { test } from "node:test";
import assert from "node:assert/strict";
import { sort, source, facts, reply, missing } from "../sorter/sort.js";
import { SAMPLES } from "../sorter/samples.js";
import { RULES } from "../sorter/rules.js";

const S = Object.fromEntries(SAMPLES.map((s) => [s.id, s.text]));
const top = (t) => sort(t).matches[0]?.rule.id;

test("every rule has a docs link, steps and an owner", () => {
  for (const r of RULES) {
    assert.match(r.link, /^https:\/\/docs\.litellm\.ai\/docs\//, r.id);
    assert.ok(r.steps.length && r.cause && ["gateway", "provider", "setup", "client"].includes(r.who), r.id);
  }
});

test("provider vs gateway follows the docs' quick rule", () => {
  assert.equal(source(S.t1).name, "OpenAI");
  assert.equal(source(S.t3).name, "Anthropic");
  assert.equal(source(S.t6).name, "Azure OpenAI");
  assert.equal(source(S.t2).who, "gateway");
  assert.equal(source(S.t4).who, "gateway");
  assert.equal(source(S.t5).who, "unknown");
});

test("provider 429 is not mistaken for LiteLLM's own rate limit", () => {
  const r = sort(S.t1);
  assert.equal(r.matches[0].rule.id, "provlimit");
  assert.ok(!r.matches.some((m) => m.rule.id === "gwlimit"));
  assert.equal(r.owner, "provider");
});

test("gateway's own 429 is read as the gateway", () => {
  const t = `{"error": {"message": "Rate limit exceeded for api_key: b2f139a7... Limit type: requests. Current limit: 1, Remaining: 0.", "type": "throttling_error", "param": null, "code": "429"}}`;
  const r = sort(t);
  assert.equal(r.matches[0].rule.id, "gwlimit");
  assert.equal(r.owner, "gateway");
});

test("each sample lands on the right cause", () => {
  assert.equal(top(S.t2), "budget");
  assert.equal(top(S.t3), "overloaded");
  assert.equal(top(S.t4), "access");
  assert.equal(top(S.t5), "oom");
  assert.equal(top(S.t6), "connect");
});

test("tag routing is not read as a plain access denial", () => {
  const t = `{"error": {"message": "Not allowed to access model due to tags configuration", "code": "401"}}`;
  assert.equal(top(t), "tags");
});

test("fallback notes: no fallback set, and the chain reports the first group", () => {
  const ids = sort(S.t3).notes.map((n) => n.id);
  assert.ok(ids.includes("chain") && ids.includes("nofallback"));
  assert.match(sort(S.t3).notes.find((n) => n.id === "nofallback").text, /claude-backup/);
  assert.match(sort(S.t1).notes.find((n) => n.id === "retried").text, /2 times/);
});

test("facts: status, type, model group, call id, version", () => {
  assert.deepEqual(
    { code: facts(S.t3).code, group: facts(S.t3).group },
    { code: "500", group: "claude-main" },
  );
  assert.equal(facts(S.t2).type, "budget_exceeded");
  assert.equal(facts(S.t2).version, "1.74.3");
  assert.equal(facts(S.t5).version, "1.74.3");
  assert.equal(facts(S.t6).callId, "019b2c4d-e5f6-7890-abcd-ef1234567890");
});

test("a broken api_base is the customer's setup even though Azure is named", () => {
  const r = sort(S.t6);
  assert.equal(r.owner, "setup");
  assert.match(reply(r, "Wei"), /deployment rather than in LiteLLM/);
});

test("reply names the owner, the steps and the doc, and asks for what's missing", () => {
  const out = reply(sort(S.t1), "Priya");
  assert.match(out, /^Hi Priya/);
  assert.match(out, /coming from OpenAI, not from LiteLLM/);
  assert.match(out, /1\. /);
  assert.match(out, /docs\.litellm\.ai/);
  assert.match(out, /x-litellm-call-id/);
});

test("unknown paste asks for the call id instead of guessing", () => {
  const r = sort("it just doesn't work since yesterday");
  assert.equal(r.matches.length, 0);
  assert.ok(missing(r).some((m) => /call-id/.test(m)));
  assert.match(reply(r), /couldn't match/);
});
