{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const head=$('header'),dlg=$('#dlg'),form=$('form'),done=$('.done');

// kotoba_ryu: 세 편이 10초마다 천천히 바뀐다. 직접 고르면 멈춘다
const ids=['w1','w2','w3'];let now=0,picked=matchMedia('(prefers-reduced-motion:reduce)').matches;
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

// 강조 문장과 사진: 그 자리까지 내려오면 조용히 나타난다. 사진은 다 불러온 뒤에
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const see=m=>new IntersectionObserver((es,seen)=>es.forEach(({isIntersecting:on,target:t})=>{if(!on)return;seen.unobserve(t);
    (t.decode?t.decode().catch(()=>{}):Promise.resolve()).then(()=>t.classList.remove('wait'))}),{rootMargin:m});
  const seen=see('0px 0px -20% 0px'),soon=see('0px'); // 책 그림은 화면에 들어오자마자
  $$('.vow,main img').forEach(e=>{e.classList.add('wait');(e.closest('.pickbook')?soon:seen).observe(e)})}

// 배경 음악: 누른 사람에게만. 누르기 전에는 파일을 받지도 않는다
const snd=$('.snd');let bgm,fade;
const vol=to=>{clearInterval(fade);fade=setInterval(()=>{const d=to-bgm.volume;if(Math.abs(d)<.02){bgm.volume=to;clearInterval(fade);if(!to)bgm.pause()}else bgm.volume+=Math.sign(d)*.02},50)};
const show=on=>{snd.setAttribute('aria-pressed',on);snd.title=on?'배경 음악 끄기':'배경 음악 켜기'};
const playing=()=>snd.getAttribute('aria-pressed')==='true';
const play=()=>bgm.play().then(()=>{if(playing())vol(.45)}).catch(()=>{if(!document.hidden)show(false)});
snd.onclick=()=>{if(!bgm){bgm=new Audio('bgm.mp3');bgm.loop=true;bgm.volume=0}
  const on=!playing();show(on);on?play():vol(0)};
document.addEventListener('visibilitychange',()=>{if(!bgm||!playing())return;if(document.hidden){clearInterval(fade);bgm.pause()}else play()});

// 문의 창
const KEY='04ae3ff5-67fd-4751-8bd2-2a6717a1c218';
let busy=false;
const fail=t=>{const f=$('#fail');f.textContent=t;f.hidden=!t};
const send=async()=>{
  if(!KEY){fail('아직 문의를 받을 준비가 되지 않았습니다.');return false}
  const how=$('#how').value.trim();
  const d={access_key:KEY,subject:'사이트에서 온 문의',from_name:'유창원 사이트',name:$('#who').value.trim(),message:$('#what').value.trim(),contact:how};
  if(/^\S+@\S+\.\S+$/.test(how))d.email=how;
  try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d),signal:AbortSignal.timeout(15000)});
    if(r.ok&&(await r.json()).success)return true}catch{}
  fail('보내지 못했습니다. 쓰신 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.');return false};
const names=['who','what','how','yes'];
const miss=id=>{const e=$('#'+id),bad=e.type==='checkbox'?!e.checked:!e.value.trim(),m=(e.closest('.ok')||e).nextElementSibling;m.hidden=!bad;e.setAttribute('aria-invalid',bad);return bad};
names.forEach(id=>$('#'+id).addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true')miss(id)}));
const veil=$('.veil'),behind=[head,$('main'),$('.skip')];let from;
const shut=()=>{dlg.close();veil.hidden=true;behind.forEach(e=>e.inert=false);from?.focus()};
$$('[data-ask]').forEach(b=>b.onclick=()=>{from=b;form.hidden=false;done.hidden=true;behind.forEach(e=>e.inert=true);veil.hidden=false;dlg.show()});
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
