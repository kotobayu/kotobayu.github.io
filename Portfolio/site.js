{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const head=$('header'),dlg=$('#dlg'),form=$('form'),done=$('.done');

// kotoba_ryu: 두 편이 10초마다 천천히 바뀐다. 직접 고르면 멈춘다
const ids=['w1','w2'];let now=0,picked=matchMedia('(prefers-reduced-motion:reduce)').matches;
const word=i=>{now=i;ids.forEach((id,n)=>{const w=$('#'+id);w.classList.toggle('off',n!==i);w.inert=n!==i});$$('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===ids[i]));$('#nth').textContent=i+1};
$$('[data-w]').forEach(b=>b.onclick=()=>{picked=true;word(ids.indexOf(b.dataset.w))});$('.next').onclick=()=>{picked=true;word((now+1)%ids.length)};word(0);
setInterval(()=>{const s=$('.stage');if(picked||document.hidden||s.matches(':hover,:focus-within'))return;word((now+1)%ids.length)},10000);

// 지금 보는 곳
const parts=$$('main>section,footer');
const here=()=>{let c=parts[0];for(const p of parts)if(p.getBoundingClientRect().top<innerHeight*.4)c=p;return c};
const mark=()=>{const c=here(),u=[...parts].reverse().find(p=>p.getBoundingClientRect().top<=64)||parts[0];
  $$('nav a').forEach(a=>{const on=a.hash==='#'+c.id;a.classList.toggle('on',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
  const y=innerHeight*.35,t=u.id==='works'&&-u.getBoundingClientRect().top<y?'2':u.dataset.tone;
  head.classList.toggle('dark',t<3);
  head.style.background={1:'#131c25',2:'#263f50',3:'#d3dddf',4:'#eceeea'}[t]};
addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);

// 강조 문장: 화면에 들어올 때 조용히 나타난다
const vow=$('.vow');
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){vow.classList.add('wait');
  const seen=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){vow.classList.remove('wait');seen.disconnect()}},{rootMargin:'0px 0px -20% 0px'});seen.observe(vow)}

// 문의 창
const KEY='04ae3ff5-67fd-4751-8bd2-2a6717a1c218';
let busy=false;
const captcha=()=>{if($('#cap'))return;const s=document.createElement('script');s.id='cap';s.src='https://web3forms.com/client/script.js';s.async=true;document.body.append(s)};
const fail=t=>{const f=$('#fail');f.textContent=t;f.hidden=!t};
const send=async()=>{
  if(!KEY){fail('아직 문의를 받을 준비가 되지 않았습니다.');return false}
  const how=$('#how').value.trim(),token=$('[name=h-captcha-response]',form)?.value;
  if(!token){fail('사람인지 확인하는 칸을 눌러 주세요.');return false}
  const d={access_key:KEY,subject:'사이트에서 온 문의',from_name:'유창원 사이트',name:$('#who').value.trim(),message:$('#what').value.trim(),contact:how,'h-captcha-response':token};
  if(/^\S+@\S+\.\S+$/.test(how))d.email=how;
  try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d),signal:AbortSignal.timeout(15000)});
    if(r.ok&&(await r.json()).success)return true}catch{}
  self.hcaptcha?.reset?.();fail('보내지 못했습니다. 쓰신 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.');return false};
const names=['who','what','how','yes'];
const miss=id=>{const e=$('#'+id),bad=e.type==='checkbox'?!e.checked:!e.value.trim(),m=(e.closest('.ok')||e).nextElementSibling;m.hidden=!bad;e.setAttribute('aria-invalid',bad);return bad};
names.forEach(id=>$('#'+id).addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true')miss(id)}));
const veil=$('.veil'),behind=[head,$('main'),$('.skip')];let from;
const shut=()=>{dlg.close();veil.hidden=true;behind.forEach(e=>e.inert=false);from?.focus()};
$$('[data-ask]').forEach(b=>b.onclick=()=>{from=b;form.hidden=false;done.hidden=true;behind.forEach(e=>e.inert=true);veil.hidden=false;dlg.show();captcha()});
$$('[data-close]').forEach(b=>b.onclick=shut);
veil.onclick=shut;addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.open)shut()});
form.onsubmit=async e=>{e.preventDefault();if(busy)return;fail('');
  const bad=names.filter(miss);if(bad.length)return $('#'+bad[0]).focus();
  const btn=$('[type=submit]',form);busy=btn.disabled=true;btn.textContent='보내는 중';
  const ok=$('.trap').value||await send();
  busy=btn.disabled=false;btn.textContent=ok?'보내기':'다시 보내기';if(!ok)return;
  form.reset();form.hidden=true;done.hidden=false;done.focus()};

mark();
}
