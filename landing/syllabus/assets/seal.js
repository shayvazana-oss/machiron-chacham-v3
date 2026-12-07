/* official-looking seal */
let sid=0;
function seal(el){
  const k=el.dataset.seal, u='s'+(sid++);
  const t=k==='gov'?{top:'תעודת הסמכה ממשלתית',bot:'NO-CODE · AI · AGENTS',a:'#F7DE8F',b:'#B98523',c:'#8A5F12',ring:'#1E2945',inner:'#22305A',center:'check'}
                   :{top:'תעודת בוגר הקורס',bot:'AGENTS · AUTOMATION',a:'#E4FBB4',b:'#84CC16',c:'#4D7C0F',ring:'#1E2945',inner:'#22305A',center:'spark'};
  let star='';const N=40;for(let i=0;i<=N*2;i++){const an=i/(N*2)*Math.PI*2-Math.PI/2,r=i%2?92.5:99;star+=(i?'L':'M')+(100+r*Math.cos(an)).toFixed(2)+','+(100+r*Math.sin(an)).toFixed(2)}
  let leaves='';for(const side of [-1,1])for(let i=0;i<9;i++){const an=(side<0?180:0)+side*(-62+i*14.5);const rad=an*Math.PI/180,x=100+40*Math.cos(rad),y=104+40*Math.sin(rad);leaves+=`<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="5.4" ry="2.3" transform="rotate(${(an+90+side*28).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})" fill="url(#${u}g)"/>`}
  const center=t.center==='check'?`<path d="M80 101 L95 116 L121 86" fill="none" stroke="url(#${u}g)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
                                 :`<path d="M100 72 L107 95 L130 102 L107 109 L100 132 L93 109 L70 102 L93 95Z" fill="url(#${u}g)"/>`;
  const rib=el.dataset.ribbon, ribbon=rib?`<path d="M62 160 L44 232 L60 222 L70 240 L86 172Z" fill="#B91C1C"/><path d="M62 160 L44 232 L60 222 L70 240 L86 172Z" fill="url(#${u}r)"/><path d="M138 160 L156 232 L140 222 L130 240 L114 172Z" fill="#1D4ED8"/><path d="M138 160 L156 232 L140 222 L130 240 L114 172Z" fill="url(#${u}r)"/>`:'';
  el.innerHTML=`<svg viewBox="0 0 200 ${rib?245:200}" style="font-family:Heebo;direction:ltr">
  <defs>
   <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset=".45" stop-color="${t.b}"/><stop offset=".7" stop-color="${t.a}"/><stop offset="1" stop-color="${t.c}"/></linearGradient>
   <linearGradient id="${u}r" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
   <path id="${u}t" d="M38,100 a62,62 0 1,1 124,0"/>
   <path id="${u}b" d="M27,100 a73,73 0 0,0 146,0"/>
  </defs>
  ${rib?`<filter id="${u}s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><circle cx="104" cy="108" r="95" fill="#000" opacity=".55" filter="url(#${u}s)"/>`:''}
  ${ribbon}
  <path d="${star}Z" fill="url(#${u}g)"/>
  <circle cx="100" cy="100" r="86" fill="${t.ring}"/>
  <circle cx="100" cy="100" r="82.5" fill="none" stroke="url(#${u}g)" stroke-width="1.6"/>
  <circle cx="100" cy="100" r="57" fill="${t.inner}" stroke="url(#${u}g)" stroke-width="2.2"/>
  <circle cx="100" cy="100" r="52" fill="none" stroke="url(#${u}g)" stroke-width=".6" stroke-dasharray="1.5 2"/>
  <text font-size="15.5" font-weight="900" fill="url(#${u}g)" text-anchor="middle" letter-spacing=".4"><textPath href="#${u}t" startOffset="50%">${t.top}</textPath></text>
  <text font-size="8.6" font-weight="800" fill="url(#${u}g)" text-anchor="middle" letter-spacing="2.2"><textPath href="#${u}b" startOffset="50%">${t.bot}</textPath></text>
  <circle cx="27.5" cy="100" r="2.2" fill="url(#${u}g)"/><circle cx="172.5" cy="100" r="2.2" fill="url(#${u}g)"/>
  ${leaves}${center}
  </svg>`;
}
document.querySelectorAll('[data-seal]').forEach(seal);
