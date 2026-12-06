import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBlocks, parseInline } from "./richtext.ts";
import { orderSources } from "./sources.ts";
import { extractDetail } from "./api.ts";
import { parseStoredChat } from "./storage.ts";

test("turns [BNS-318] into cite nodes", () => {
  assert.deepEqual(parseInline("Cheating is in [BNS-318] and [BNSS-173]."), [
    { type: "text", value: "Cheating is in " },
    { type: "cite", id: "BNS-318" },
    { type: "text", value: " and " },
    { type: "cite", id: "BNSS-173" },
    { type: "text", value: "." },
  ]);
});

test("splits grouped citations and keeps section letters", () => {
  const ids = parseInline("[BNS-318, BNS-319A]")
    .filter((n) => n.type === "cite")
    .map((n) => n.id);
  assert.deepEqual(ids, ["BNS-318", "BNS-319A"]);
});

test("ignores ordinary brackets", () => {
  assert.deepEqual(parseInline("see [note] and [1]"), [
    { type: "text", value: "see [note] and [1]" },
  ]);
});

test("bold can contain citations; Hindi text is untouched", () => {
  const nodes = parseInline("**धोखाधड़ी [BNS-318]** सज़ा");
  assert.equal(nodes[0]?.type, "bold");
  assert.deepEqual(nodes[1], { type: "text", value: " सज़ा" });
});

test("parses paragraphs, lists and headings", () => {
  const blocks = parseBlocks("## Punishment\nUp to 3 years.\n\n- one\n- two\n\n1. a\n2. b");
  assert.deepEqual(
    blocks.map((b) => b.type),
    ["heading", "paragraph", "list", "list"],
  );
  const lists = blocks.filter((b) => b.type === "list");
  assert.deepEqual(
    lists.map((l) => (l.type === "list" ? [l.ordered, l.items.length] : [])),
    [
      [false, 2],
      [true, 2],
    ],
  );
});

test("orders cited sources first and removes duplicates", () => {
  const out = orderSources(
    [
      { id: "BNS-1", title: "a", reason: "search" },
      { id: "BNSS-173", title: "b", reason: "cross_ref" },
      { id: "BNS-318", title: "c", reason: "search" },
      { id: "BNS-318", title: "c", reason: "search" },
    ],
    ["BNS-318", "BNSS-173"],
  );
  assert.deepEqual(
    out.map((s) => s.id),
    ["BNS-318", "BNSS-173", "BNS-1"],
  );
});

test("extracts FastAPI validation messages", () => {
  assert.equal(extractDetail({ detail: "Too short" }), "Too short");
  assert.equal(
    extractDetail({ detail: [{ msg: "String should have at least 3 characters" }] }),
    "String should have at least 3 characters",
  );
  assert.equal(extractDetail({}), null);
});

test("stored chat drops malformed messages and bad JSON", () => {
  assert.equal(parseStoredChat("{nope"), null);
  const chat = parseStoredChat(
    JSON.stringify({
      conversationId: "abc",
      messages: [{ id: "1", role: "user", content: "hi there" }, { role: "assistant" }],
    }),
  );
  assert.equal(chat?.conversationId, "abc");
  assert.equal(chat?.messages.length, 1);
});
