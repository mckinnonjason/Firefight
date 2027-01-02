const nozzle=`<svg viewBox="0 0 490 270" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="steel" x2="0" y2="1"><stop stop-color="#627887"/><stop offset=".23" stop-color="#f8ffff"/><stop offset=".56" stop-color="#9dabb3"/><stop offset=".82" stop-color="#465464"/><stop offset="1" stop-color="#94a7b0"/></linearGradient><linearGradient id="red" x2="0" y2="1"><stop stop-color="#a62916"/><stop offset=".23" stop-color="#ff7545"/><stop offset=".48" stop-color="#fa4422"/><stop offset="1" stop-color="#792222"/></linearGradient></defs>
<g transform="rotate(-15 240 150)" stroke="#141e2d" stroke-width="4" stroke-linejoin="round">
<path d="M188 134v-62q0-15 17-15h91q12 0 12 15v62" fill="none" stroke="#10232d" stroke-width="23"/>
<rect x="198" y="43" width="90" height="27" rx="7" fill="url(#red)"/>
<path d="M43 133h66v46H43Z" fill="#e9a838"/>
<path d="M171 166l-18 66q-1 12 15 12h23l28-63" fill="#384856"/>
<rect x="82" y="113" width="73" height="83" rx="11" fill="url(#steel)"/>
<rect x="137" y="120" width="175" height="69" rx="17" fill="url(#red)"/>
<circle cx="200" cy="153" r="19" fill="url(#steel)"/><circle cx="200" cy="153" r="7" fill="#425465"/>
<path d="M265 120L360 108V200L265 189Z" fill="url(#steel)"/>
<rect x="320" y="106" width="91" height="96" rx="8" fill="url(#red)"/>
<rect x="372" y="99" width="59" height="110" rx="8" fill="#2e4250"/>
${[0,1,2,3,4].map(i=>`<path d="M380 ${112+i*21}h44" stroke="#617686" stroke-width="7"/><path d="M90 ${123+i*16}h36" stroke="#415869" stroke-width="6"/>`).join('')}
<ellipse cx="432" cy="154" rx="17" ry="54" fill="url(#steel)"/><ellipse cx="433" cy="154" rx="10" ry="39" fill="#112333"/></g></svg>`
const shapes:Record<string,string>={
  Hose:'<path d="M244 28Q216 87 168 146a91 91 0 1 0 152 0Q274 90 244 28" fill="#56cefb"/><path d="M193 175q-7 36 32 48" stroke="#ccefff" stroke-width="14"/>',
  Firefighter:'<path d="M137 178Q139 48 245 48T356 178L388 200H97Z"/><path d="M220 53h50l-7 110h-34Z" fill="#ffdb78"/><path d="M138 170h212l-4 31H142Z" fill="#333f50"/><path d="M214 127l31-12 31 12v39l-31 23-31-23Z" fill="#fac648"/>',
  Truck:'<path d="M52 82h233v16h95l46 61v45H52Z"/><path d="M310 110h58l33 46h-91Z" fill="#a4def5"/><path d="M76 102h190v63H76Z" fill="#839db0"/><path d="M52 178h375" stroke="#ffdb78" stroke-width="11"/><circle cx="130" cy="202" r="35" fill="#364556"/><circle cx="352" cy="202" r="35" fill="#364556"/><path d="M51 63h249M168 63v17M262 63v17" stroke="#bacdd9" stroke-width="10"/>',
  Air:'<path d="M55 55h351M250 55v40M204 188v37M306 188v37M158 227h205l21-12" stroke="#a2b5c6" stroke-width="9"/><path d="M177 115Q217 58 321 99Q463 197 318 196H208l-55-50-115-27V63h25l21 44Z"/><path d="M298 99q51 10 75 55h-75Z" fill="#b5e8ff"/>',
  Water:'<path d="M181 230V92q0-70 64-70t64 70v138Z"/><path d="M165 87h160M167 226h156M150 135h190" stroke="#f7b736" stroke-width="22"/><circle cx="245" cy="142" r="47"/><circle cx="245" cy="142" r="26" fill="#ffc550"/>',
  City:'<path d="M148 24h192v215H148Z" fill="#d0e3ea"/><path d="M194 24h100v30H194Z" fill="#faa544"/><path d="M182 100h122m-122 38h122m-122 38h64" stroke="#365167" stroke-width="12"/><circle cx="306" cy="193" r="34"/>'
}
export function illustration(category:string,tier:number){
  if(category==='Hose'&&(tier===1||tier===2))return `<svg viewBox="0 0 490 270" aria-hidden="true"><g transform="rotate(-12 245 135)" stroke="#0c1d2b" stroke-width="7" stroke-linejoin="round"><rect x="298" y="100" width="115" height="43" rx="9" fill="#f44b28"/><path d="M130 141L103 223Q100 238 122 238H173L207 154" fill="#ffb333"/><rect x="96" y="84" width="245" height="89" rx="22" fill="#19bed5"/><rect x="118" y="37" width="190" height="60" rx="29" fill="#c4ed39"/><path d="M141 56H265" stroke="#eaffae" stroke-linecap="round"/><path d="M130 115H265" stroke="#75e9ec" stroke-linecap="round"/><rect x="316" y="80" width="34" height="95" rx="8" fill="#fcb945"/></g></svg>`
  if(category==='Hose'&&tier>=5)return nozzle
  return `<svg viewBox="0 0 490 270" aria-hidden="true"><g stroke="#0d1c2b" fill="#ff532e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${shapes[category]}</g></svg>`
}
