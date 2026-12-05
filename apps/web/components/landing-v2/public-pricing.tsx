'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Layers, Zap, GitBranch, Check } from 'lucide-react';
import type { ChallengePlan } from '@/lib/challenge-plans-api';

const matrix = [
  [5000,19,27,49], [10000,32,45,79], [25000,79,99,189],
  [50000,139,179,399], [100000,219,269,799],
];
const formats = [
  { key: 'TWO_STEP', label: '2-Step Challenge', Icon: Layers },
  { key: 'ONE_STEP', label: '1-Step Challenge', Icon: GitBranch },
  { key: 'INSTANT_FUNDING', label: 'Instant Funding', Icon: Zap },
];
const money = (value: number, currency = 'USD') => new Intl.NumberFormat('en-US', {
  style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(value);

export function PublicPricing({ catalog }: { catalog: ChallengePlan[] | null }) {
  const sizes = catalog ? [...new Set(catalog.map(p => Number(p.accountSize)))].sort((a,b)=>a-b) : matrix.map(row=>row[0]);
  const [size,setSize] = useState(sizes[0]);
  const fallback = matrix.find(row=>row[0]===size);
  return <section id="challenges" className="band pricing"><div className="wrap">
    <span className="eyebrow">Challenge comparison</span><h2>Choose your challenge<span>.</span></h2>
    <p>Compare the one-time fee for your preferred starting account size.</p>
    {sizes.length ? <><div className="selector" role="group" aria-label="Starting account size">{sizes.map(n=><button key={n} aria-pressed={n===size} onClick={()=>setSize(n)}>{money(n)}</button>)}</div>
    <div className="cards priceGrid" key={size} aria-live="polite">{formats.map(({key,label,Icon},index)=>{
      const matches=catalog?.filter(p=>Number(p.accountSize)===size && p.challengeType===key);
      const plan=matches?.[0];
      const fee=plan ? Number(plan.price) : catalog===null ? fallback?.[index+1] : undefined;
      const rules=plan?.ruleSet?.isActive ? plan.ruleSet.ruleSetRules.filter(({rule})=>rule.isActive) : [];
      return <article key={key}><Icon className="tileIcon"/><h3>{label}</h3>
        <small>One-time purchase fee</small><strong className="fee">{fee===undefined?'Unavailable':money(fee,plan?.currency)}</strong>
        <div className="balance"><small>Starting account size</small><b>{money(size)}</b></div>
        {rules.length>0 && <ul>{rules.map(({id,rule})=><li key={id}><Check size={15}/>{rule.name} · {Number(rule.value)}{rule.isPercentage?'%':''}</li>)}</ul>}
        {matches && matches.length>1 && <p className="variant">The catalog also lists {matches.slice(1).map(p=>p.name+' at '+money(Number(p.price),p.currency)).join(', ')}. The store displays the first matching plan.</p>}
        {fee!==undefined && <Link href="/dashboard/challenge-store" className="cardButton">Explore Challenge <ArrowUpRight size={16}/></Link>}
      </article>;
    })}</div></> : <p>No active challenges are currently listed.</p>}
  </div></section>;
}
