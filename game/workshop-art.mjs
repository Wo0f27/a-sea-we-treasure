import {pearlSvg} from './pearl-renderer.mjs?v=8.0.0';
// Adapted original P03 shell artwork. Each pearl uses the shared production renderer.
export function workshopArt(shell){
 const stage=shell?.stage||'closed',opened=stage==='revealed'||stage==='collected';
 const top=opened?'translate(0 0)':'translate(0 56) scale(1 .58)';
 const pearlMarkup=shell&&stage==='revealed'?shell.rewards.map((p,i)=>{
  const count=shell.rewards.length,rows=count>3?2:1,row=rows===2&&i>=3?1:0,index=row?i-3:i,cols=rows===1?count:row?count-3:3;
  const size=count===1?72:count<=3?54:43;
  const x=200+(index-(cols-1)/2)*(size+9)-size/2,y=(rows===1?176:row?199:151)-size/2;
  const inner=pearlSvg(p.spec,'reveal-'+p.id).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  return '<g transform="translate('+x+' '+y+') scale('+(size/100)+')">'+inner+'</g>';
 }).join(''):'';
 return '<svg viewBox="0 0 400 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+(opened?'Open shell':'Oyster shell')+'"><defs><linearGradient id="shell-top" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#ffeadf"/><stop offset="1" stop-color="#bf9299"/></linearGradient><radialGradient id="shell-lining"><stop stop-color="#fff8e7"/><stop offset=".7" stop-color="#eed2d5"/><stop offset="1" stop-color="#bf9aaf"/></radialGradient></defs><ellipse cx="200" cy="233" rx="129" ry="15" fill="#70545b" opacity=".14"/>'+(stage==='closed'?'':'<g transform="'+top+'"><path d="M200 138C170 129 91 130 70 90C41 66 65 29 99 34C108 10 142 11 161 29C176 4 225 4 239 29C258 11 292 10 301 34C335 29 359 66 330 90C309 130 230 129 200 138Z" fill="url(#shell-top)" stroke="#aa7f8c" stroke-width="2"/><path d="M200 132L95 45M200 132L133 29M200 132L175 31M200 132L225 31M200 132L268 30M200 132L305 45" stroke="#ad8290" stroke-width="3" opacity=".48" fill="none"/></g>')+'<path d="M200 137C160 119 101 120 70 153C34 189 91 237 200 237C309 237 366 189 330 153C299 120 240 119 200 137Z" fill="#c79eaa" stroke="#aa798c" stroke-width="2"/><path d="M200 139C155 121 106 134 81 158C51 191 114 222 200 222C286 222 349 191 319 158C294 134 245 121 200 139Z" fill="url(#shell-lining)"/>'+(stage==='closed'?'<path d="M200 226C133 220 76 201 66 167C47 131 83 102 115 110C131 87 162 92 180 107C191 82 216 82 227 107C249 92 279 89 294 110C327 102 354 130 334 167C324 201 267 220 200 226Z" fill="url(#shell-top)" stroke="#aa7f8c" stroke-width="3"/><path d="M200 220L102 128M200 220L141 109M200 220L181 112M200 220L226 112M200 220L265 109M200 220L307 128" fill="none" stroke="#ad8290" stroke-width="3" opacity=".48"/>':'')+pearlMarkup+(stage==='collected'?'<circle cx="200" cy="175" r="31" fill="#fbf8eb"/><path d="M185 175L196 186L217 161" stroke="#6b9c86" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</svg>';
}

