// BriefReady rule-based engine (no AI API, runs fully in browser)
const CAT={Pages:['home page','about','contact','product page','gallery','blog','pages'],Features:['login','search','cart','booking','chat','dashboard'],Payments:['payment','razorpay','stripe','upi','checkout','cash on delivery'],Content:['logo','image','copy','video','content'],Design:['modern','minimal','responsive','color','theme','simple','clean'],Timeline:['deadline','asap','week','month','within'],Budget:['budget','₹','$','price'],Tech:['react','wordpress','shopify','hosting','domain'],Integrations:['whatsapp','instagram','email','google']};
const VAGUE=['modern','simple','clean','nice','good','fast','asap','soon','user-friendly','professional','some','few','etc','flexible','quick'];
const NEG=['no','not','without','skip','remove','instead','initially','later','only','cancel'];
const QT={Payments:'Which payment methods should customers use: UPI, cards, or cash on delivery?',Design:"You mentioned '{t}'. Can you share 2-3 websites you like?",Timeline:'What is the exact deadline date?',Budget:'What is your budget range?',Content:'Will you provide the logo, images and text, or should we create them?',Tech:'Do you already have hosting and a domain name?',Pages:'Which pages do you need exactly?',Features:"How should '{t}' work?",Integrations:'Which accounts should we connect?',General:"Can you explain '{t}' in more detail?"};
const kws=t=>{t=t.toLowerCase();return Object.entries(CAT).flatMap(([c,a])=>a.filter(k=>t.includes(k)).map(k=>[c,k]))};
const vag=s=>VAGUE.filter(w=>new RegExp('\\b'+w+'\\b','i').test(s));
const clean=s=>s.replace(/^(just\s+)?(build|make it|make|need it|need|add|also add)\s+/i,'');
function extract(text){let n=0;const items=[];
 text.split(/[.;\n!?]+|\band\b|,/i).map(s=>s.trim()).filter(s=>s.length>3).forEach(s=>{const k=kws(s),v=vag(s);
  items.push({id:'R'+(++n),cat:k.length?k[0][0]:'General',title:clean(s),src:s,status:v.length||!k.length?'UNCLEAR':'CONFIRMED',kw:k.map(x=>x[1]),note:v.length?'Vague: '+v.join(', '):''})});
 ['Payments','Content','Timeline','Budget','Tech'].forEach(c=>{if(!items.some(i=>i.cat==c))items.push({id:'R'+(++n),cat:c,title:c+' not specified',src:'—',status:'MISSING',kw:[],note:''})});
 return items}
const makeQs=items=>items.filter(i=>i.status!='CONFIRMED').map(i=>({id:i.id,cat:i.cat,q:(QT[i.cat]||QT.General).replace('{t}',i.title),state:'Pending'}));
function detect(items,t){const out=[];
 t.split(/[.;\n!?]+/).map(s=>s.trim()).filter(Boolean).forEach(s=>{const sl=s.toLowerCase(),k=kws(s).map(x=>x[1]),neg=NEG.some(w=>new RegExp('\\b'+w+'\\b').test(sl));
  const m=items.find(i=>i.status!='MISSING'&&i.status!='REMOVED'&&i.kw.some(x=>k.includes(x)));
  if(m)out.push({type:neg?'REMOVED':(sl.includes(clean(m.src).toLowerCase())?'UNCHANGED':'CHANGED'),title:m.title,item:m.id,old:m.src,now:s});
  else if(k.length)out.push({type:'NEW',title:clean(s),cat:kws(s)[0][0],old:'',now:s})});
 return out}
function gen(p){const a=s=>p.items.filter(i=>i.status==s),li=x=>x.map(i=>'- '+i.title+(i.src!='—'?'  [source: "'+i.src+'"]':'')).join('\n')||'- None';
 return `PROJECT BRIEF: ${p.name}\nClient: ${p.client}\n\nCONFIRMED REQUIREMENTS\n${li(a('CONFIRMED'))}\n\nCHANGES LOG\n${p.changes.filter(c=>c.type!='UNCHANGED').map(c=>`- ${c.type}: ${c.title} (${c.dec})`).join('\n')||'- No changes'}\n\nOPEN ITEMS\n${[...a('UNCLEAR'),...a('MISSING')].map(i=>'- '+i.title+' — To be confirmed').join('\n')||'- None'}\n\nRule-based output — please review before using.`}
