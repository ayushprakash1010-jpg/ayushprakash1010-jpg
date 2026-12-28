// Shows README.md the way GitHub would, on this computer only. Run node src/preview.mjs,
// then open preview/index.html. The theme buttons copy what GitHub's own theme setting does.
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const inline = (s) => s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const block = (b) => {
  const h = /^(#{1,3}) (.+)$/.exec(b);
  if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
  if (/^<!--/.test(b)) return '';
  if (/^<(?!sub)/.test(b)) return b;
  if (/^- /.test(b)) return `<ul>${b.split(/\n(?=- )/).map((i) => `<li>${inline(i.slice(2))}</li>`).join('')}</ul>`;
  return `<p>${inline(b)}</p>`;
};
const readme = fs.readFileSync(new URL('README.md', root), 'utf8').replace(/\r\n/g, '\n');
const body = readme.trim().split(/\n{2,}/).map(block).join('\n');

const page = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><base href="../"><meta name="viewport" content="width=device-width"><title>Profile preview</title>
<style>
:root{--bg:#fff;--fg:#1f2328;--line:#d1d9e0;--link:#0969da;--mute:#59636e}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0d1117;--fg:#f0f6fc;--line:#3d444d;--link:#4493f8;--mute:#9198a1}}
:root[data-theme=dark]{--bg:#0d1117;--fg:#f0f6fc;--line:#3d444d;--link:#4493f8;--mute:#9198a1}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;overflow-wrap:break-word}
article{box-sizing:border-box;max-width:896px;margin:24px auto;padding:24px;border:1px solid var(--line);border-radius:6px}
@media (max-width:767px){article{margin:0;padding:16px;border:0}}
.file{font:12px ui-monospace,SFMono-Regular,Consolas,monospace;margin-bottom:16px}
p,ul{margin:0 0 16px}ul{padding-left:2em}li+li{margin-top:.25em}a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}
h2,h3{margin:24px 0 16px;font-weight:600;line-height:1.25}h2{font-size:1.5em;padding-bottom:.3em;border-bottom:1px solid var(--line)}h3{font-size:1.25em}
img{max-width:100%}sub{font-size:75%;line-height:0;position:relative;bottom:-.25em}
</style>
<article><div class="file">ayushprakash1010-jpg / README.md</div>
${body}
</article>
<script>
const theme = new URLSearchParams(location.search).get('theme');
if (theme) {
  document.documentElement.dataset.theme = theme;
  for (const s of document.querySelectorAll('picture source')) {
    const m = /prefers-color-scheme: (dark|light)/.exec(s.media);
    if (m) s.media = m[1] === theme ? 'all' : 'not all';
  }
}
</script></html>
`;
const frame = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Profile preview</title>
<style>
body{margin:0;height:100vh;display:flex;flex-direction:column;background:#8b949e;font:14px "Segoe UI",system-ui,sans-serif}
nav{display:flex;gap:24px;padding:10px 16px;background:#24292f;color:#fff}fieldset{border:0;margin:0;padding:0;display:flex;gap:12px}label{cursor:pointer}
iframe{flex:1;width:100%;border:0;margin:0 auto;background:#fff}
</style>
<nav>
<fieldset><label><input type="radio" name="theme" value="" checked> Same as this computer</label><label><input type="radio" name="theme" value="light"> Light</label><label><input type="radio" name="theme" value="dark"> Dark</label></fieldset>
<fieldset><label><input type="radio" name="width" value="100%" checked> Desktop</label><label><input type="radio" name="width" value="390px"> Phone</label></fieldset>
</nav>
<iframe title="Profile preview" src="page.html"></iframe>
<script>
const view = document.querySelector('iframe'), pick = (n) => document.querySelector('input[name=' + n + ']:checked').value;
addEventListener('change', () => { view.style.width = pick('width'); view.src = 'page.html' + (pick('theme') ? '?theme=' + pick('theme') : ''); });
</script></html>
`;
fs.mkdirSync(new URL('preview/', root), { recursive: true });
fs.writeFileSync(new URL('preview/page.html', root), page);
fs.writeFileSync(new URL('preview/index.html', root), frame);
console.log('Open preview/index.html in a browser.');
