'use strict';
(() => {
  const $ = (selector) => document.querySelector(selector);
  const terms = Array.from(document.querySelectorAll('.cuts button'));
  // The original is also the no-script version, so never replace it with a partial exercise.
  const caption = $('#line');
  if (caption.textContent !== terms.map(b=>b.textContent).join('')) return;
  const reset = $('#reset');
  const kept = b => b.getAttribute('aria-pressed') === 'false';
  function render() {
    const current = terms.filter(kept).map(b=>b.textContent).join('');
    const count = Array.from(current).length;
    const missing = terms.find(b=>b.hasAttribute('data-keep') && !kept(b));
    const ok = !missing && count <= 10;
    caption.textContent = current;
    caption.parentElement.hidden = !count;
    $('#tally').textContent = count + ' / 10 字';
    $('#message').textContent = missing ? '留住「' + missing.textContent + '」' : ok ? '符合要求' : '还超 ' + (count-10) + ' 字';
    $('#workbench').classList.toggle('ready',ok);
    reset.disabled = terms.every(kept);
  }
  for (const term of terms) {
    term.onclick = () => {
      term.setAttribute('aria-pressed', String(kept(term)));
      render();
    };
  }
  reset.onclick = () => {
    for (const term of terms) term.setAttribute('aria-pressed','false');
    render();
    terms[0].focus({preventScroll:true});
  };
  $('.quiz .hint').textContent = '点词删到十字以内，再点恢复。';
  render();
  $('#workbench').hidden = false;
})();
