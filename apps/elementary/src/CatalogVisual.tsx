/** Small reusable illustrations; no image downloads or mathematical state. */
export function CatalogBanner({mode,art}:{mode:'learn'|'explore'|'play';art:string}){
 const text={learn:['Learn new things','Try a lesson.'],explore:['Find out how numbers work','Try things out.'],play:['Math adventures','Choose a game.']}[mode];
 return <div className={`g1-catalog-banner mode-${mode}`} style={{backgroundImage:`url(${art})`}}><div className="g1-catalog-banner-copy"><strong>{text[0]}</strong><p>{text[1]}</p></div></div>;
}
const counters=(n:number,x:number,y:number,tone:'blue'|'gold'='blue')=>Array.from({length:n},(_,i)=><g key={`${x}:${y}:${i}`} transform={`translate(${x+(i%5)*19} ${y+Math.floor(i/5)*19})`}><ellipse cy="7" rx="8" ry="3" fill="#354d6e" opacity=".18"/><circle cy="2" r="7.5" fill={tone==='blue'?'#32639f':'#9f7027'}/><circle r="7.5" fill={tone==='blue'?'#77b8ed':'#efc46b'} stroke={tone==='blue'?'#32639f':'#a5782e'}/><ellipse cx="-2" cy="-3" rx="3" ry="1.5" fill="#fff" opacity=".65"/></g>);
const ten=(x:number,y:number)=><g transform={`translate(${x} ${y})`}>{Array.from({length:10},(_,i)=><rect key={i} x={i*9} width="9" height="15" rx="1" fill="#77b8ed" stroke="#32639f"/>)}</g>;
const mathText=(text:string,x:number,y:number,size=18)=><text x={x} y={y} textAnchor="middle" fill="#213e68" fontSize={size} fontWeight="800">{text}</text>;
export function CatalogIllustration({id,symbol}:{id:string;symbol:string}){
 let graphic;
 if(/count-on|count-back|number-line|count-on-and-back/.test(id))graphic=<><path d="M18 61H222" stroke="#345b8b" strokeWidth="3"/>{Array.from({length:7},(_,i)=><g key={i}><path d={`M${24+i*32} 55v12`} stroke="#345b8b" strokeWidth="2"/>{mathText(String(i+1),24+i*32,82,12)}</g>)}<path d={id.includes('count-back')?'M152 51Q104 1 56 51l4-12m-4 12l12-1':'M56 51Q104 1 152 51l-12-1m12 1l-4-12'} stroke="#35785e" strokeWidth="3" fill="none"/></>;
 else if(/frames|make-five-and-ten/.test(id))graphic=<>{Array.from({length:10},(_,i)=><g key={i}><rect x={69+i%5*22} y={19+Math.floor(i/5)*23} width="21" height="22" rx="3" fill="#fff" stroke="#8da9ca"/>{i<7&&counters(1,79+i%5*22,29+Math.floor(i/5)*23,i<5?'blue':'gold')}</g>)}{mathText('7',120,85,19)}</>;
 else if(/number-chart|numbers-to-120/.test(id))graphic=<>{Array.from({length:20},(_,i)=><g key={i}><rect x={58+i%10*12.5} y={18+Math.floor(i/10)*23} width="12" height="22" rx="1" fill={i%5===4?'#f5d38c':'#fff'} stroke="#9bb2ce"/>{mathText(String(i+1),64+i%10*12.5,32+Math.floor(i/10)*23,9)}</g>)}{mathText('… 120',120,85,15)}</>;
 else if(id.includes('number-rack'))graphic=<>{[0,1].map(row=><g key={row}><path d={`M20 ${28+row*33}H220`} stroke="#956e44" strokeWidth="5"/>{Array.from({length:10},(_,i)=><g key={i}>{counters(1,30+i*19,28+row*33,i<5?'blue':'gold')}</g>)}</g>)}</>;
 else if(/groups-of-ten|tens-and-ones|make-a-number|break-apart|ten-more|subtract-tens|read-the-number|write-the-number|number-pieces/.test(id))graphic=<>{ten(36,22)}{ten(36,42)}{counters(4,151,33,'gold')}{mathText(symbol,120,85,17)}</>;
 else if(/same-amount|compare|more-or-less|balance-tool|number-balancer/.test(id))graphic=<><rect x="16" y="16" width="93" height="53" rx="6" fill="#fff" stroke="#a5bad6"/><rect x="131" y="16" width="93" height="53" rx="6" fill="#fff" stroke="#a5bad6"/>{counters(4,28,39)}{counters(id.includes('same-amount')||id.includes('balance')?4:3,144,39,'gold')}{mathText(symbol,120,86,18)}</>;
 else if(/put-together|take-away|partners|turn-it-around|families|missing-number/.test(id))graphic=<>{counters(3,28,34)}{mathText(id.includes('take-away')?'−':'+',106,42,24)}{counters(2,143,34,'gold')}{mathText(symbol==='?'?'3 + ? = 5':symbol,120,83,19)}</>;
 else graphic=<>{counters(5,82,33)}{mathText(symbol,120,80,18)}</>;
 return <div className="g1-catalog-symbol" aria-hidden="true"><svg viewBox="0 0 240 100" focusable="false"><rect width="240" height="100" rx="9" fill="#e7f0fb"/><path d="M0 72Q120 48 240 72V100H0" fill="#dbe7f5"/>{graphic}</svg></div>;
}
