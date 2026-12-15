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
    function clear() { note.textContent='';result.textContent='';result.hidden=true }
    field.addEventListener('input',clear);
    $('#topic').addEventListener('change',clear);
    $('#generate').onclick=async()=>{
      clear();
      const raw=field.value.trim();
      const match=raw.match(/^https:\/\/www\.yituohub\.si\/sign-up\?aff=([a-zA-Z0-9]{4})$/);
      if(!match) { note.textContent='请使用易拓「邀请用户」里的完整链接。';field.focus();return }
      const file=$('#topic').value;
      if (![...routes,'river.html','jinling.html'].includes(file))return;
      const target=new URL(file,shareRoot);
      target.searchParams.set('src','partner');
      target.hash='invite='+match[1];
      result.textContent=target.href;result.hidden=false;
      await copy(target.href,'邀请链接已复制');
    };
    return;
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
    const url=new URL(['river','jinling'].includes(page)?page+'.html':routes[messages.indexOf(page)],shareRoot);
    url.searchParams.set('src','share');
    copy(url.href,code?'普通分享，不含邀请':page==='jinling'?'已复制短片链接':'已复制练习链接');
  };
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
