'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const here = new URL(location.href);
  const src = here.searchParams.get('src');
  const known = new Set(['github','weixin','douyin','channels','bili','zhihu','referral','share','guide','studio','x','partner','wiki','article','qr','yituo','weibo','labs','demo']);
  const channel = known.has(src) ? src : 'lab';
  const invitePattern = /^[A-Za-z0-9]{4}$/;
  const origin = 'https://www.yituohub.si';
  const shareRoot = 'https://yan9651688.github.io/yituo-ai-lab/';
  const page = document.body.dataset.page;
  const routes = ['index.html','more.html','excel.html','check.html','reply.html','revise.html'];
  const messages = ['order','repeat','office','office2','creator','creator2'];
  const success = $('#toast');
  let hideTimer;
  function alertUser(s) {
    clearTimeout(hideTimer);
    success.textContent=s;
    success.classList.add('on');
    hideTimer=setTimeout(()=>success.classList.remove('on'),2600);
  }
  async function copy(text,ok) {
    try { await navigator.clipboard.writeText(text);alertUser(ok);return true }
    catch {
      const d=$('#manual');
      const field=d.querySelector('textarea');
      field.value=text;
      if (typeof d.showModal==='function') d.showModal(); else d.setAttribute('open','');
      field.focus();field.select();field.setSelectionRange(0,text.length);
      return false;
    }
  }
  $('#close').onclick=()=>$('#manual').close();
  if (page==='partner') {
    const field=$('#invite-url'), note=$('#validation'), result=$('#generated');
    const clear=$('#clear'), button=$('#generate'), info=$('#privacy'), topic=$('#topic');
    function link(source) {
      const raw=field.value.trim();
      const match=raw.match(/^https:\/\/www\.yituohub\.si\/sign-up\?aff=([a-zA-Z0-9]{4})$/);
      if(raw&&!match)return;
      if (![...routes,'river.html','jinling.html'].includes(topic.value))return;
      const target=new URL(topic.value,shareRoot);
      target.searchParams.set('src',match?'partner':source);
      if(match)target.hash='invite='+match[1];
      return target.href;
    }
    let signature;
    function refresh(event){
      const current=topic.value+'|'+field.value;
      if(event?.type==='change'&&current===signature)return;
      signature=current;
      if(result.textContent!==link('share')){result.hidden=true;result.textContent=''}
      clear.hidden=!field.value.length;button.textContent=field.value.trim()?'复制邀请':'复制链接';
      const url=link('qr');
      note.textContent=url?'':'请粘贴易拓的完整邀请链接。';
      info.textContent=field.value.trim()&&url?'海报含邀请，注册由对方选择。':'仅在本机生成，请勿输入密钥。';
      document.dispatchEvent(new CustomEvent('poster-refresh',{detail:{url,file:topic.value}}));
    }
    document.addEventListener('poster-ready',refresh);
    field.addEventListener('input',refresh);
    field.addEventListener('change',refresh);
    topic.addEventListener('change',refresh);
    clear.onclick=()=>{field.value='';refresh();field.focus()};
    button.onclick=async()=>{
      const url=link('share');
      if(!url){refresh();field.focus();return}
      result.textContent=url;result.hidden=false;
      await copy(url,field.value.trim()?'邀请链接已复制':'练习链接已复制');
    };
    window.addEventListener('pageshow',refresh);
    refresh();return;
  }
  const invitation=new URLSearchParams(here.hash.slice(1)).get('invite')||'';
  let code=invitePattern.test(invitation)?invitation:'';
  document.querySelectorAll('[data-internal]').forEach(a=>{
    const next=new URL(a.getAttribute('href'),location.href);
    if (next.pathname.endsWith('/partners.html')) return;
    if(known.has(src)) next.searchParams.set('src',channel);
    if(code)next.hash='invite='+code;
    a.href=next.href;
  });
  const visit=new URL('/playground',origin);
  visit.search=new URLSearchParams({utm_source:channel,utm_medium:'workshop',utm_campaign:'practice',utm_content:page});
  if(code) {
    $('#invite').hidden=false;
    // Do not set an affiliate code on page view. Only pass it on an explicit invitation sign-up.
    const reg=new URL('/sign-up',origin);
    reg.searchParams.set('aff',code);
    reg.searchParams.set('redirect',visit.pathname+visit.search);
    const link=document.createElement('a');
    link.href=reg.href;link.textContent='接受邀请注册';link.target='_blank';link.rel='noopener noreferrer';
    $('#invite').prepend(link,' · ');
    $('#remove').onclick=()=>{
      code='';
      const no=new URL(location.href);
      no.hash='';
      history.replaceState(null,'',no.href);
      document.querySelectorAll('[data-internal]').forEach(a=>{a.hash=''});
      $('#invite').hidden=true;
      link.remove();
      alertUser('已去除邀请');
    };
  }
  $('#try').href=visit.href;
  const share=$('[data-share]');
  share.hidden=false;
  share.onclick=()=>{
    const url=new URL(['river','jinling','ledger'].includes(page)?page+'.html':routes[messages.indexOf(page)],shareRoot);
    url.searchParams.set('src','share');
    copy(url.href,code?'普通分享，不含邀请':page==='jinling'?'已复制短片链接':page==='ledger'?'分享链接不含你的表格':'已复制练习链接');
  };
  if(page==='ledger'){
    const button=$('#copy')
    button.hidden=false
    button.onclick=()=>copy($('#source').textContent,'已复制虚构例题')
    return
  }
  if(page==='jinling'&&$('#author-link')){
    // A shared partner link always takes priority. Removing an invite never proposes a replacement.
    const inviteLink=$('#author-link');
    function checkAuthor() {
      inviteLink.hidden=Boolean(invitation)||new URLSearchParams(location.hash.slice(1)).has('invite');
    }
    checkAuthor();
    window.addEventListener('hashchange',checkAuthor);
    const take=$('#take');
    take.hidden=false;
    take.onclick=()=>copy($('#umbrella').textContent,'已复制红伞分镜');
  }
  if(page==='river'||page==='jinling'){
    const source=new URL($('#case').href);
    source.searchParams.set('utm_source',channel);
    source.searchParams.set('utm_campaign','practice');
    source.searchParams.set('utm_medium','workshop');
    source.searchParams.set('utm_content',page);
    $('#case').href=source.href;
    const copyArt=$('#copy');
    const name=copyArt.textContent;
    copyArt.hidden=false;
    let tid, request=0;
    document.addEventListener('sample-change',()=>{request++;clearTimeout(tid);copyArt.textContent=name;success.classList.remove('on')});
    copyArt.onclick=async()=>{
      const current=++request;
      if(await copy($('#source').textContent,'已复制，登录易拓后粘贴') && current===request){
        copyArt.textContent='已复制';
        clearTimeout(tid);
        tid=setTimeout(()=>{copyArt.textContent=name},3000);
      }
    };
    return;
  }
  $('#sample').href='https://github.com/yan9651688/yituo-ai-lab/blob/main/examples/'+page+'.md';
  const section=$('.quiz');
  const buttons=Array.from(section.querySelectorAll('[data-choice]'));
  $('.choices').hidden=false;
  const missed=new Set();
  buttons.forEach(b=>b.onclick=()=>{
    const old=b.getAttribute('aria-pressed')==='true';
    const ok=b.dataset.choice===section.dataset.key;
    if(!old&&!ok)missed.add(b.dataset.choice);
    const explain=ok||missed.size>1;
    $('#nudge').hidden=explain;
    $('#explanation').hidden=!explain;
    buttons.forEach(x=>{
      x.setAttribute('aria-pressed',String(x===b&&!old));
      x.classList.toggle('positive',!old&&explain&&x.dataset.choice===section.dataset.key);
    });
    $('.answer').hidden=old;
    $('#judgment').textContent=old?'':ok?'答对了':'再核对';
  });
  const copyBtn=$('#copy');copyBtn.hidden=false;
  let reset;
  copyBtn.onclick=async()=>{
    const done=await copy($('#source').textContent,'已复制，登录易拓后粘贴');
    if(!done)return;
    copyBtn.textContent='已复制';
    $('#try').classList.add('primary');
    copyBtn.classList.remove('primary');
    clearTimeout(reset); reset=setTimeout(()=>{copyBtn.textContent='复制示例'},3800);
  };
})();
