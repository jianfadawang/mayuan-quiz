const paths={
home:'M3 10 12 3l9 7v9q0 2-2 2h-4v-7H9v7H5q-2 0-2-2Z',
wrong:'M6 3h13v18H6q-2 0-2-2V5q0-2 2-2ZM4 17h15M9 8l5 5m0-5-5 5',
star:'m12 2 3 6.4 7 .9-5.1 5 .9 7L12 18l-6 3.3 1-7-5-5 7-.9Z',
history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',
gear:'M10 2h4l.7 2.6 2.2 1.3 2.6-.6 2 3.5-1.9 2v2.5l1.9 2-2 3.5-2.6-.6-2.2 1.3L14 22h-4l-.7-2.5-2.2-1.3-2.6.6-2-3.5 1.9-2v-2.5l-1.9-2 2-3.5 2.6.6 2.2-1.3ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
edit:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5',
arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',next:'m9 5 7 7-7 7',play:'M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z',
exam:'M8 5H5q-1 0-1 2v13q0 1 1 1h14q1 0 1-1V7q0-2-1-2h-3M8 3h8v4H8ZM8 12h8m-8 4h5',
grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
x:'M5 5l14 14M5 19 19 5',check:'m4 12 5 5L20 6',chart:'M5 20v-8m7 8V4m7 16V9',bolt:'M14 2 3 14h8l-1 8 11-13h-8Z',
shuffle:'M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
target:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 7-7m-3 3V5l4-4v3h3l-4 4Z',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',upload:'M12 15V3M7 8l5-5 5 5M3 15v5h18v-5',
time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6l3 2'
}
const icon=(n,w=21,fill='none')=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round" fill="${fill}" aria-hidden="true"><path d="${paths[n]}"/></svg>`
const flame='<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true"><path fill="#ff6728" d="M10 0Q14 10 6 11L5 7C-7 22 7 30 15 27C25 25 28 9 10 0"/><path fill="#ffce38" d="M12 12C12 17 4 19 9 25Q12 29 17 25Q21 20 12 12"/></svg>'
const spark='<svg class="spark" viewBox="0 0 50 54"><path d="M25 3Q28 23 47 27Q28 29 25 51Q22 30 3 27Q22 24 25 3" fill="#ffe352" stroke="#54322d" stroke-width="3.8" stroke-linejoin="round"/></svg>'
const runner=`<div class="scene" aria-hidden="true">${spark.repeat(3)}
<svg class="pony" viewBox="0 0 420 320" stroke="#30253a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="#ffa554">
<ellipse cx="201" cy="295" rx="111" ry="11" fill="#793e2c" stroke="none" opacity=".16"/>
<g class="bounce">
<path fill="#914535" d="M275 216Q300 161 342 187Q378 205 393 184Q398 209 373 215L391 215Q369 246 334 222Q309 203 289 238Z"/>
<path fill="none" stroke="#c66d45" d="M311 202Q327 194 344 205T369 210"/>
<path d="M211 215Q221 266 181 264Q158 260 162 239L176 211Z" fill="#df773c"/>
<path d="M180 243 192 263Q164 269 162 242Z" fill="#63394a"/>
<path d="M264 202Q328 212 323 252Q320 273 295 264L251 236Z" fill="#e88242"/>
<path d="M302 222Q336 237 318 262Q307 273 289 259Q303 244 302 222Z" fill="#613945"/>
<g transform="rotate(-20 274 151)"><rect x="217" y="123" width="84" height="94" rx="24" fill="#3572db"/><rect x="248" y="123" width="58" height="85" rx="22" fill="#61b9ff"/><path d="M254 142q23-13 40 1" fill="none" stroke="#bbebff"/><rect x="270" y="160" width="42" height="41" rx="12" fill="#ffca46"/><path d="M274 175h36" stroke-width="4"/></g>
<path d="M169 150Q180 133 214 155Q235 176 279 182C319 195 304 242 265 247Q202 256 154 221Z"/>
<path fill="#ffe2ae" stroke="none" d="M166 194Q181 225 252 229L253 244Q190 246 156 215Z"/>
<path d="M269 209Q276 231 251 269Q233 293 213 269Q204 258 222 225"/>
<path d="M217 243Q232 262 259 256Q242 295 215 274Q202 264 217 243Z" fill="#67404b"/>
<path d="M177 225Q160 260 111 239Q87 227 106 205Q115 193 156 198" />
<path d="M140 198Q121 216 123 244Q84 237 101 207Q111 192 140 198Z" fill="#67404b"/>
<path d="M212 147Q268 169 253 222" fill="none" stroke-width="20"/><path d="M212 147Q268 169 253 222" fill="none" stroke="#509dff" stroke-width="9"/>
<path fill="#ff553a" d="M202 163C254 178 274 71 361 118L336 128L353 149C285 130 277 208 204 187Z"/>
<path d="M278 145Q303 117 327 124" fill="none" stroke="#ff9871"/>
<path d="M155 159Q191 198 230 149Q261 165 232 192Q200 223 148 198Z" fill="#ff542d"/>
<path d="M202 199Q226 194 237 174" fill="none" stroke="#ff9776"/>
<image href="pony.svg" width="221" height="214" x="44" y="1" transform="rotate(-10 155 120)"/>
</g></svg></div>`
const illustrations={
s:'<circle cx="37" cy="43" r="30" fill="#3288ee"/><circle cx="35" cy="40" r="28" fill="#73c7ff"/><circle cx="35" cy="40" r="21" fill="#fff"/><circle cx="35" cy="40" r="13" fill="#3995ff"/><circle cx="35" cy="40" r="5" fill="white"/><path d="M35 40 64 11" stroke-width="5"/><path fill="#ffb532" d="M51 24v-9L64 3l1 9 10 1-13 12Z"/>',
m:'<g transform="rotate(10 40 40)"><rect x="19" y="9" width="50" height="62" rx="9" fill="#8860dc"/></g><g transform="rotate(-9 40 40)"><rect x="11" y="10" width="50" height="62" rx="9" fill="#c3a6ff"/><rect x="17" y="16" width="38" height="49" rx="5" fill="#fff"/><rect x="26" y="6" width="20" height="13" rx="4" fill="#ffca48"/><path d="m23 32 3 3 6-7m-9 17 3 3 6-7m-9 17 3 3 6-7M38 32h10M38 45h10M38 58h7" fill="none"/></g>',
j:'<path d="M16 25Q16 12 30 12h27q16 0 16 15v15q0 12-13 12v9L44 54H30" fill="#ff8770"/><path d="M6 38Q6 24 20 24h28q13 0 13 14v11q0 13-13 13H32L17 73V62Q6 62 6 49Z" fill="#53dc99"/><path d="m21 43 9 9 16-17" stroke-width="7" fill="none" stroke="white"/><path d="M16 31h12" stroke="#aaffd0" stroke-width="3"/>',
p:'<g transform="rotate(9 40 40)"><path d="M10 10H61V58Q61 69 68 69H19Q10 69 10 60Z" fill="#fffcf0"/><path d="M61 24H73V61Q73 73 61 67Z" fill="#ffc346"/><path d="M19 20H51" stroke-width="7" stroke="#ff7049"/><rect x="18" y="31" width="16" height="16" rx="2" fill="#ff9e52"/><path d="M41 33h11M41 44h11M19 56h33"/></g><path d="m3 19 3 3M8 7l3 5M20 2v5" stroke="#ff7835" stroke-width="4"/>'
}
const art=k=>`<svg class="art" aria-hidden="true" viewBox="0 0 80 80" stroke="#282840" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${illustrations[k]}</svg>`
