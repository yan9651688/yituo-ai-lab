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
  async function copy(text,ok,isCurrent) {
    try {
      await navigator.clipboard.writeText(text);
      if(isCurrent && !isCurrent()){alertUser('题目已变，请重新复制');return false}
      alertUser(ok);return true;
    }
    catch {
      if(isCurrent && !isCurrent()){alertUser('题目已变，请重新复制');return false}
      const d=$('#manual');
      const field=d.querySelector('textarea');
      field.value=text;
      if (typeof d.showModal==='function') d.showModal(); else d.setAttribute('open','');
      field.focus();field.select();field.setSelectionRange(0,text.length);
      return false;
    }
  }
  $('#close').onclick=()=>{
    const d=$('#manual');
    if(typeof d.close==='function')d.close();else d.removeAttribute('open');
  };
  if (page==='partner') {
    const field=$('#invite-url'), note=$('#validation'), result=$('#generated');
    const clear=$('#clear'), button=$('#generate'), info=$('#privacy'), topic=$('#topic');
    const preview=$('#topic-preview');
    const topics=new Set(Array.from(topic.options,o=>o.value).filter(s=>/^[a-z]+\.html$/.test(s)));
    function requestedTopic(){
      const keys=new URL(location.href).searchParams.getAll('topic');
      const candidate=keys.length===1?keys[0]+'.html':'';
      return topics.has(candidate)?candidate:'index.html';
    }
    topic.value=requestedTopic();
    const films={
      'cache.html':{name:'金陵雪夜',id:'cache',duration:'24 秒',size:['9.2','13.9']},
      'audit.html':{name:'只问了一句',id:'audit',duration:'26 秒',size:['9.0','9.6']}
    };
    const downloads=$('#film-pick');
    function selectFilm(){
      if(!downloads)return;
      const film=films[topic.value];
      downloads.hidden=!film;
      if(!film){downloads.open=false;return}
      if(downloads.dataset.for===film.id)return;
      downloads.open=false;
      downloads.dataset.for=film.id;
      $('#film-name').textContent=film.name;
      $('#film-time').textContent=film.duration+' · 纯配乐';
      $('#film-preview').href=film.id+'.html?src=share#clip';
      $('#film-preview').setAttribute('aria-label','预览'+film.name+'，新标签打开');
      ['横屏','竖屏'].forEach((shape,i)=>{
        const anchor=i?$('#film-tall'):$('#film-wide');
        anchor.href='film/'+film.id+(i?'-tall':'')+'.mp4';
        anchor.download=film.name+'-'+shape+'.mp4';
        anchor.querySelector('span').textContent=film.size[i]+' MB';
      });
    }
    function link(source) {
      const raw=field.value.trim();
      const match=raw.match(/^https:\/\/www\.yituohub\.si\/sign-up\?aff=([a-zA-Z0-9]{4})$/);
      if(raw&&!match)return;
      if(!topics.has(topic.value))return;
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
      selectFilm();
      if(preview)preview.href=(topics.has(topic.value)?topic.value:'index.html')+'?src=share';
      if(result.textContent!==link('share')){result.hidden=true;result.textContent=''}
      clear.hidden=!field.value.length;button.textContent=field.value.trim()?'复制邀请':'复制链接';
      const url=link('qr');
      note.textContent=url?'':'请粘贴易拓的完整邀请链接。';
      info.textContent=field.value.trim()&&url?'海报含邀请，离开此页清空输入。':'仅在本机生成，请勿输入密钥。';
      document.dispatchEvent(new CustomEvent('poster-refresh',{detail:{url,file:topic.value}}));
    }
    document.addEventListener('poster-ready',refresh);
    field.addEventListener('input',refresh);
    field.addEventListener('change',refresh);
    topic.addEventListener('change',event=>{
      if(topics.has(topic.value)){
        const key=topic.value.slice(0,-5);
        try{history.replaceState(history.state,'',location.pathname+'?topic='+key)}catch{}
      }
      refresh(event);
    });
    clear.onclick=()=>{field.value='';refresh();field.focus()};
    button.onclick=async()=>{
      const url=link('share');
      if(!url){refresh();field.focus();return}
      result.textContent=url;result.hidden=false;
      await copy(url,field.value.trim()?'邀请链接已复制':'练习链接已复制');
    };
    // An invite is supplied by the creator on this page, never by the referring lesson.
    function resetInvite(){
      field.value='';
      result.textContent='';result.hidden=true;
      const manual=$('#manual');
      manual.querySelector('textarea').value='';
      if(manual.open)manual.close();
      success.classList.remove('on');
      clearTimeout(hideTimer);
      signature=undefined;
    }
    window.addEventListener('pagehide',resetInvite);
    window.addEventListener('pageshow',event=>{
      if(event.persisted || performance.getEntriesByType?.('navigation')[0]?.type==='back_forward'){
        resetInvite();
        topic.value=requestedTopic();
      }
      refresh();
    });
    refresh();return;
  }
  const visit=new URL('/playground',origin);
  visit.search=new URLSearchParams({utm_source:channel,utm_medium:'workshop',utm_campaign:'practice',utm_content:page});
  let code='', sawInvitation=['share','qr','partner'].includes(src);
  const invitationBox=$('#invite');
  const invitationLink=document.createElement('a');
  const divider=document.createTextNode(' · ');
  invitationLink.textContent='邀请注册';
  for (const part of invitationBox.childNodes) {
    if(part.nodeType===Node.TEXT_NODE && part.textContent.includes('邀请人可能')) {
      part.textContent='邀请人可能获奖励。';
    }
  }
  invitationLink.target='_blank';
  invitationLink.rel='sponsored nofollow noopener noreferrer';
  const internal=[...document.querySelectorAll('[data-internal]')].map(a=>[a,a.dataset.route||a.getAttribute('href')]);
  const clearCurrent = () => {
    const clean=new URL(location.href);
    clean.hash='';
    clean.searchParams.set('src','share');
    history.replaceState(history.state,'',clean.href);
  };
  // Respect a deliberate removal across history and bfcache restores in this tab.
  const removedKey = value => 'lab:removed:' + value;
  function isRemoved(value) {
    try { return sessionStorage.getItem(removedKey(value))==='yes' }
    catch { return false }
  }
  // This dated verification applies only to the operator's own invitation.
  const datedCode = '6MYA';
  const authorLink = $('#author-link');
  const giftNote = document.createElement('p');
  giftNote.id = 'credit-note';
  giftNote.className = 'note';
  const rules = document.createElement('a');
  rules.className = 'minor line';
  rules.target = '_blank';
  rules.rel = 'noopener noreferrer';
  rules.href = 'https://github.com/yan9651688/yituo-ai-lab/blob/main/examples/credits.md';
  rules.textContent = '核对赠额';
  const label = document.createTextNode('');
  giftNote.append(label,'新注册并绑定可获 2 个站内额度。北京时间每天限前 100 份，以到账为准。',rules);
  function showCreditNote() {
    giftNote.remove();
    const anchor = code === datedCode ? invitationBox : authorLink;
    if(!anchor || anchor.hidden) return;
    const live = anchor.querySelector('a[href]');
    if(!live) return;
    const target = new URL(live.href);
    if(target.origin !== origin || target.pathname !== '/sign-up' ||
       target.searchParams.get('aff') !== datedCode || target.searchParams.getAll('aff').length !== 1) return;
    label.data = anchor===invitationBox ? '广告 · ' : '';
    anchor.after(giftNote);
  }
  function syncInvitation() {
    const values=new URLSearchParams(location.hash.slice(1)).getAll('invite');
    if(values.length)sawInvitation=true;
    code=values.length===1&&invitePattern.test(values[0])?values[0]:'';
    // No fallback to the author's link if the visitor arrived via someone else.
    if(code && isRemoved(code)){
      code='';
      clearCurrent();
    }
    if(authorLink)authorLink.hidden=sawInvitation || isRemoved(datedCode);
    internal.forEach(([a,url])=>{
      const next=new URL(url,location.href);
      if (next.pathname.endsWith('/partners.html')) return;
      if(sawInvitation&&!code) next.searchParams.set('src','share');
      else if(known.has(src)) next.searchParams.set('src',channel);
      if(code)next.hash='invite='+code;
      a.href=next.href;
    });
    const sourceNow=new URL(location.href).searchParams.get('src');
    visit.searchParams.set('utm_source',!code&&(sourceNow==='share'||sawInvitation&&channel==='partner')?'share':channel);
    $('#try').href=visit.href;
    invitationBox.hidden=!code;
    if(!code){
      invitationLink.removeAttribute('href');
      invitationLink.remove();
      divider.remove();
      showCreditNote();
      return;
    }
    // Do not set an affiliate code on page view. Only pass it on an explicit invitation sign-up.
    const reg=new URL('/sign-up',origin);
    reg.searchParams.set('aff',code);
    reg.searchParams.set('redirect',visit.pathname+visit.search);
    invitationLink.href=reg.href;
    if(!invitationLink.isConnected)invitationBox.prepend(invitationLink,divider);
    showCreditNote();
  }
  window.addEventListener('hashchange',syncInvitation);
  window.addEventListener('pageshow',syncInvitation);
  syncInvitation();
  $('#remove').onclick=()=>{
    if(!code)return;
    let remembered=false;
    try {
      sessionStorage.setItem(removedKey(code),'yes');
      remembered=true;
    } catch {
      // If the browser disallows storage, still strip this page and its links.
    }
    clearCurrent();
    syncInvitation();
    if(page==='start')$('.fee a').focus({preventScroll:true});
    alertUser(remembered?'本标签页已去除该邀请':'已去除本页邀请');
  };
  const share=$('[data-share]');
  share.hidden=['cost','turns','cache'].includes(page)&&$('#app').hidden;
  share.onclick=()=>{
    const url=new URL(['river','jinling','ledger','retime','cost','qinhuai','caption','paper','turns','audit','cache','start'].includes(page)?page+'.html':routes[messages.indexOf(page)],shareRoot);
    url.searchParams.set('src','share');
    copy(url.href,code?'普通分享，不含邀请':page==='start'?'已复制原题链接':page==='paper'?'已复制链接，不含题字':['jinling','qinhuai'].includes(page)?'已复制短片链接':['cost','turns','cache'].includes(page)?'只分享工具，不含用量':page==='ledger'?'分享链接不含你的表格':'已复制练习链接');
  };
  if(page==='start'){
    const change=$('#amend'), act=$('#copy'), update=$('#update'), arrival=$('#arrival');
    let revision=0;
    $('#manual').addEventListener('close',()=>{
      const field=$('#manual textarea');
      const opener=field.value.startsWith(shareRoot)?share:act;
      field.value='';
      opener.focus({preventScroll:true});
    });
    const reset=()=>{
      act.textContent='复制题目';
      act.classList.add('primary');
      $('#try').classList.remove('primary');
    };
    change.onclick=()=>{
      const expanded=update.hidden;
      revision++;
      if(success.textContent.includes('已复制'))success.classList.remove('on');
      change.setAttribute('aria-pressed',String(expanded));
      change.firstElementChild.textContent=expanded?'−':'＋';
      $('#amend-label').textContent=expanded?'撤回补充':'补一句';
      update.hidden=!expanded;
      arrival.textContent=expanded?'后天':'待确认';
      arrival.classList.toggle('confirmed',expanded);
      reset();
    };
    act.onclick=async()=>{
      if(act.disabled)return;
      const version=revision;
      const text=Array.from($('#source').children).filter(p=>!p.hidden).map(p=>p.textContent).join('\n');
      act.disabled=true;
      try{
        if(await copy(text,update.hidden?'已复制原题':'已复制补充后的题目',()=>version===revision) && version===revision){
          act.textContent='已复制';
          act.classList.remove('primary');
          $('#try').classList.add('primary');
        }
      }finally{act.disabled=false}
    };
    window.addEventListener('pagehide',()=>{revision++});
    window.addEventListener('pageshow',()=>{reset();act.disabled=false});
    change.hidden=act.hidden=false;
    return;
  }
  if(page==='caption'){
    const act=$('#copy');
    act.hidden=false;
    act.onclick=async()=>{
      if(act.disabled)return;
      act.disabled=true;
      try{
        if(await copy($('#source').textContent,'已复制，登录后粘贴到对话框')){
          act.classList.remove('primary');
          $('#try').classList.add('primary');
        }
      }finally{act.disabled=false}
    };
    return;
  }
  if(page==='audit'){
    $('#reload').onclick=event=>{event.preventDefault();location.reload()};
    $('#copy').hidden=false;
    $('#copy').onclick=()=>copy($('#source').textContent,'已复制当前练习题');
    return;
  }
  if(page==='paper'){
    $('#copy').hidden=false;
    $('#copy').onclick=()=>copy($('#source').textContent,'已复制原题，不含你的题字');
    return;
  }
  if(page==='qinhuai'){
    $('#copy').hidden=false;
    $('#copy').onclick=()=>copy($('#source').textContent,'已复制八音盒分镜');
    return;
  }
  if(page==='cost'||page==='turns'||page==='cache'){
    const quote=$('#copy');
    quote.onclick=()=>{
      if(!quote.disabled&&quote.dataset.summary)copy(quote.dataset.summary,'已复制试算明细');
    };
    document.addEventListener('cost-ready',()=>{share.hidden=false},{once:true});
    $('#retry').onclick=event=>{event.preventDefault();location.reload()};
    document.getElementById('cost-script').addEventListener('error',()=>{
      $('#wait').textContent='未能加载试算。';
    });
    return;
  }
  if(page==='ledger'||page==='retime'){
    const button=$('#copy')
    button.hidden=false
    button.onclick=()=>copy($('#source').textContent,page==='ledger'?'已复制虚构例题':'已复制片中例题，未含个人字幕')
    return
  }
  if(page==='jinling'&&$('#author-link')){
    // A shared partner link always takes priority. Removing an invite never proposes a replacement.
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
