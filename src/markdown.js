// A tiny markdown renderer for the service notes: ## / ### headings, nested - lists, > quotes,
// paragraphs, **bold**, *italic*, `code` and [links](https://…). The "# Title" line is skipped (shown above).

export const escapeHTML = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(t) {
  return escapeHTML(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

export function markdownToHTML(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  let html = '', depth = 0, para = [];
  const closeLists = to => { while (depth > to) { html += '</li></ul>'; depth--; } };
  const flushPara = () => { if (para.length) { html += '<p>' + inline(para.join(' ')) + '</p>'; para = []; } };
  for (const raw of lines) {
    if (/^#\s/.test(raw)) continue;
    const h = raw.match(/^(##+)\s+(.*)/);
    const li = raw.match(/^(\s*)[-*]\s+(.*)/);
    const bq = raw.match(/^>\s?(.*)/);
    if (h) {
      flushPara(); closeLists(0);
      const tag = h[1].length === 2 ? 'h4' : 'h5';
      html += `<${tag}>${inline(h[2])}</${tag}>`;
    } else if (li) {
      flushPara();
      const lvl = Math.floor(li[1].length / 2) + 1;
      if (lvl > depth) { while (depth < lvl) { html += '<ul><li>'; depth++; } }
      else { closeLists(lvl); html += '</li><li>'; }
      html += inline(li[2]);
    } else if (bq) { flushPara(); closeLists(0); html += '<blockquote>' + inline(bq[1]) + '</blockquote>'; }
    else if (!raw.trim()) flushPara();
    else { closeLists(0); para.push(raw.trim()); }
  }
  flushPara(); closeLists(0);
  return html;
}
