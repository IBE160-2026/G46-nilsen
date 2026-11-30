"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const code = fs.readFileSync(path.join(__dirname, "../src/client/continuation-formatting.js"), "utf8");
const context = { window: {} };
vm.runInNewContext(code, context, { filename: "continuation-formatting.js", timeout: 1000 });

const moduleApi = context.window.SamtalestotteContinuationFormatting;
assert.equal(typeof moduleApi?.createFormatting, "function", "Browser module registration");
assert.throws(() => moduleApi.createFormatting({}), /requires escapeHtml/, "Missing injected sanitizers must fail");

const escapeHtml = value => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");
let lastRole;
const formatter = moduleApi.createFormatting({
  escapeHtml,
  cleanStoredConversationText(text, role) {
    lastRole = role;
    return String(text ?? "");
  }
});
const { formatInlineReplyMarkdown, formatContinuationReply } = formatter;

assert.equal(formatInlineReplyMarkdown("**Hei**"), "<strong>Hei</strong>");
assert.match(formatInlineReplyMarkdown("«Kan vi snakke?»"), /<em class="spoken-example">«Kan vi snakke\?»<\/em>/);
const injection = formatInlineReplyMarkdown('<img src=x onerror="alert(1)"> & **trygt**');
assert.ok(!injection.includes("<img"), "Untrusted HTML must be escaped");
assert.ok(injection.includes("&lt;img"), "HTML escaping remains active");
assert.ok(injection.includes("<strong>trygt</strong>"), "Whitelisted markdown still works");

const result = formatContinuationReply("## Plan\n\n- **Først**\n- Deretter\n\n> «Hei»\n\n1. Neste");
assert.equal(lastRole, "assistant", "Stored conversation scrubber must run with assistant role");
assert.ok(result.includes('<div class="reply-section">'), "Heading section");
assert.ok(result.includes("<ul>"), "List opens");
assert.ok(result.includes("</ul>"), "List closes");
assert.ok(result.includes("<blockquote>"), "Quote remains formatted");
assert.ok(result.includes("<strong>Først</strong>"), "Nested formatting");
assert.ok(result.includes("1. Neste"), "Numbered heading remains present");
assert.equal(formatContinuationReply(" \n \r\n"), "<p>Ingen tekst.</p>", "Empty response");
assert.ok(!formatContinuationReply("<script>alert(1)</script>").includes("<script>"), "Untrusted HTML stays escaped");

console.log("Continuation formatting: DOM-free registration, escaping, headings, quotes, bullets and empty state OK");
