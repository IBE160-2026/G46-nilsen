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

// Test the actual openHistory() function with controlled HTTP responses.
// A 401/500/network failure must never be rendered as "no saved conversations".
const vm = require('node:vm');
const from = app.indexOf('async function openHistory() {');
const to = app.indexOf('\nfunction renderHistory(items)', from);
assert(from >= 0 && to > from, 'Cannot isolate actual history loading function');
const historySource = app.slice(from, to);

function historyHarness(reply, currentUser = { id:'synthetic-user' }) {
  const list = { innerHTML:'' };
  const count = { textContent:'previous count' };
  const loggedOut = { hidden:true };
  const loggedIn = { hidden:false };
  const elements = {
    '#history-list': list, '#history-count': count,
    '#history-logged-out': loggedOut, '#history-logged-in': loggedIn
  };
  const renders = [];
  const requests = [];
  const context = {
    currentUser, document:{querySelector:selector=>elements[selector]},
    setBreadcrumb:()=>{}, showView:()=>{},
    renderHistory:items=>renders.push(items),
    fetch:async (...args)=>{ requests.push(args); return typeof reply === 'function' ? reply() : reply; }
  };
  vm.runInNewContext(historySource + '\nthis.openHistory = openHistory;', context);
  return { ...elements, list, count, loggedOut, loggedIn, requests, renders, run:()=>context.openHistory() };
}

(async () => {
  const empty = historyHarness({ok:true,status:200,json:async()=>({items:[]})});
  await empty.run();
  assert.equal(empty.renders.length,1,'Genuinely empty history should render');
  assert.equal(empty.renders[0].length,0);
  assert.equal(empty.list.innerHTML.includes('Kunne ikke'),false);
  assert.equal(empty.requests[0][0],'/api/history');
  assert.equal(empty.count.textContent,'');

  const one = historyHarness({ok:true,status:200,json:async()=>({items:[{id:'synthetic'}]})});
  await one.run();
  assert.equal(one.renders[0].length,1,'Successful history must be passed through');

  for (const status of [401,403]) {
    const expired = historyHarness({ok:false,status,json:async()=>({items:[]})});
    await expired.run();
    assert.equal(expired.renders.length,0,'Expired auth cannot become an empty list');
    assert.match(expired.list.innerHTML,/Logg inn på nytt/);
    assert.match(expired.list.innerHTML,/role="alert"/);
    assert.equal(expired.count.textContent,'');
  }

  const unavailable = historyHarness({ok:false,status:503,json:async()=>({items:[]})});
  await unavailable.run();
  assert.equal(unavailable.renders.length,0,'HTTP 503 cannot become an empty list');
  assert.match(unavailable.list.innerHTML,/Kunne ikke hente historikken/);
  assert.match(unavailable.list.innerHTML,/role="alert"/);

  const malformed = historyHarness({ok:true,status:200,json:async()=>({error:'unexpected'})});
  await malformed.run();
  assert.equal(malformed.renders.length,0,'Malformed response cannot become an empty list');
  assert.match(malformed.list.innerHTML,/Kunne ikke hente historikken/);

  const offline = historyHarness(()=>Promise.reject(new Error('network offline')));
  await offline.run();
  assert.equal(offline.renders.length,0,'Network failure cannot become an empty list');
  assert.match(offline.list.innerHTML,/Prøv igjen/);
  assert.doesNotMatch(offline.list.innerHTML,/network offline/, 'Do not leak diagnostic details into UI');

  const signedOut = historyHarness(null, null);
  await signedOut.run();
  assert.equal(signedOut.loggedOut.hidden,false);
  assert.equal(signedOut.loggedIn.hidden,true);
  assert.equal(signedOut.requests.length,0,'Signed-out user must not fetch history');
  console.log('Historikk-HTTP-regresjon: tom liste, 1 element, 401/403, 503, ugyldig svar, nettfeil, avlogget OK');
})().catch(error => { console.error(error); process.exitCode=1; });

console.log('Historikk/samtale-hotfix OK');


