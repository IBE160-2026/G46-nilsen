const fs=require('fs');const assert=require('assert');
const app=fs.readFileSync('app.js','utf8');
const continuation=fs.readFileSync('src/client/continuation-formatting.js','utf8');

assert(app.includes("function cleanStoredConversationText(text, role='assistant')"));
assert(app.includes("function getConversationTurnText(element)"));
assert(app.includes("element.dataset.messageText"));
assert(!app.includes("text:el.innerText.replace("));
assert(app.includes("setConversationTurnText(user, 'user', question)"));
assert(app.includes("setConversationTurnText(assistant, 'assistant', assistantReply)"));
assert(app.includes("const cleanText=cleanStoredConversationText(turn.text, role)"));
assert(continuation.includes("function formatInlineReplyMarkdown(text)"));
assert(app.includes("continuationFormattingModule.createFormatting({ escapeHtml, cleanStoredConversationText })"));
assert(continuation.includes(".replace(/\\\\\\*/g, '*')"));
assert(continuation.includes("'<strong>$1</strong>'"));

// v19.12.3 har ny, ryddet bobleimplementasjon. Historikk-hotfixen skal fortsatt være intakt.
assert(app.includes("function speechBubblePath(width, bodyHeight)"));
assert(!app.includes("speech-tail-fixed"));

assert(app.includes("function clearDocumentSelection()"), 'Mangler nullstilling av nettleserens tekstmarkering');
assert(app.includes("selection.removeAllRanges()"), 'Tekstmarkering blir ikke faktisk fjernet');
assert(/function loadHistoryItem[\s\S]*?clearDocumentSelection\(\)/.test(app), 'Historikkbytte nullstiller ikke gammel tekstmarkering');
assert(/function showView[\s\S]*?requestAnimationFrame\([\s\S]*?clearDocumentSelection\(\)/.test(app), 'Visningsbytte rydder ikke tekstmarkering etter rendring');

console.log('Historikk/samtale-hotfix OK');


