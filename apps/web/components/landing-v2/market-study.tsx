import { useId } from 'react';

// A deterministic landscape of candles. Coordinates are artwork, never quotes.
const heights = [144,155,138,150,133,119,126,99,112,87,75,88,64,77,60,43,51,34];
export function MarketStudy({ compact = false }: { compact?: boolean }) {
  const id = useId().replace(/:/g, '');
  return <svg viewBox="0 0 560 365" role="img" aria-label="Illustration of rising and falling blue candlesticks above a perspective grid" className="marketArt">
    <defs>
      <linearGradient id={id+'body'} x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#72bdff"/><stop offset="1" stopColor="#1250cf"/></linearGradient>
      <radialGradient id={id+'halo'}><stop stopColor="#b5d8ff" stopOpacity=".8"/><stop offset="1" stopColor="#eff6ff" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="300" cy="210" rx="270" ry="154" fill={'url(#'+id+'halo)'}/>
    <g className="perspectiveGrid" fill="none" stroke="#a4c6ed" strokeWidth=".8">
      {Array.from({length:19},(_,i)=><path key={i} d={`M ${19+i*17} ${224+i*5.2} l 213 -103`}/>)}
      {Array.from({length:15},(_,i)=><path key={i} d={`M ${19+i*15.2} ${224-i*7.35} l 306 94`}/>)}
    </g>
    <g className="candles">{heights.map((y,i)=>{
      const x=49+i*26, height=18+(i*7)%39, down=i%4===2;
      return <g key={x} style={{animationDelay: `${-i*.19}s`}}>
        <path d={`M ${x} ${y+height+18} V ${245-i*2}`} stroke="#89b7ed" strokeDasharray="2 5"/>
        <path d={`M ${x} ${y-13} v ${height+31}`} stroke={down?'#7194ba':'#1769e8'} strokeWidth="2"/>
        <path d={`M ${x-6} ${y} l 6 -3 7 2 -6 4z`} fill={down?'#bfd4ee':'#79c5ff'}/>
        <path d={`M ${x-6} ${y} l 7 3 v ${height} l -7 -3z`} fill={down?'#abc3df':'url(#'+id+'body)'}/>
        <path d={`M ${x+1} ${y+3} l 6 -4 v ${height} l -6 4z`} fill={down?'#7d9cbf':'#164fb1'}/>
      </g>;
    })}</g>
    {!compact && <g fill="none" stroke="#377ddd"><path className="studyLine" pathLength="1" d="M 70 114 h 50 l 15 15 M 409 229 h 50 l 14 -14" strokeWidth="1"/><circle cx="70" cy="114" r="3"/><circle cx="473" cy="215" r="3"/></g>}
  </svg>;
}
