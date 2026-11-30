// Text-only formatting for assistant continuations. No DOM, network or global state.
// escapeHtml and the existing privacy/history scrubber are injected by app.js.
(function registerContinuationFormatting(root) {
  "use strict";
  function createFormatting({ escapeHtml, cleanStoredConversationText } = {}) {
    if (typeof escapeHtml !== "function" || typeof cleanStoredConversationText !== "function") {
      throw new TypeError("Continuation formatting requires escapeHtml and cleanStoredConversationText.");
    }
    function formatInlineReplyMarkdown(text) {
      let safe = escapeHtml(String(text || ''));
  
      // Noen KI-svar kan inneholde escapet markdown. Normaliser bare tegnene vi støtter.
      safe = safe
        .replace(/\\\*/g, '*')
        .replace(/\\:/g, ':');
  
      // Begrenset inline-Markdown: fet tekst.
      safe = safe.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
      // Sitatet er det lederen kan si høyt, mens teksten rundt er forklaring.
      return safe.replace(/«([^»\n]{2,500})»/g, '<em class="spoken-example">«$1»</em>');
    }
  
    function formatContinuationReply(text) {
      const normalized = cleanStoredConversationText(text, 'assistant').replace(/\r/g, '');
      const lines = normalized.split('\n');
      let html = ''; let listOpen = false; let sectionOpen = false;
      const closeList = () => { if (listOpen) { html += '</ul>'; listOpen = false; } };
      const closeSection = () => { closeList(); if (sectionOpen) { html += '</div>'; sectionOpen = false; } };
  
      for (const raw of lines) {
        const line = raw.trim();
        if (!line) { closeList(); continue; }
  
        const heading = line.match(/^(?:#{1,4}\s*)?(\d+)[.)]?\s*(.+)$/);
        const hashHeading = line.match(/^#{1,4}\s+(.+)$/);
  
        if (heading || hashHeading) {
          closeSection();
          sectionOpen = true;
          const headingText = heading ? `${heading[1]}. ${heading[2]}` : hashHeading[1];
          html += `<div class="reply-section"><h4>${formatInlineReplyMarkdown(headingText)}</h4>`;
          continue;
        }
  
        if (/^[-•]\s+/.test(line)) {
          if (!listOpen) { html += '<ul>'; listOpen = true; }
          html += `<li>${formatInlineReplyMarkdown(line.replace(/^[-•]\s+/, ''))}</li>`;
          continue;
        }
  
        closeList();
        if (/^>\s*/.test(line)) {
          html += `<blockquote>${formatInlineReplyMarkdown(line.replace(/^>\s*/, ''))}</blockquote>`;
        } else {
          html += `<p>${formatInlineReplyMarkdown(line)}</p>`;
        }
      }
  
      closeSection();
      return html || '<p>Ingen tekst.</p>';
    }
    return Object.freeze({ formatInlineReplyMarkdown, formatContinuationReply });
  }
  root.SamtalestotteContinuationFormatting = Object.freeze({ createFormatting });
})(typeof window !== "undefined" ? window : globalThis);
