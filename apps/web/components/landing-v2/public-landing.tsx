'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, ChartCandlestick, ChevronDown, CircleCheck, Compass, CreditCard, Fingerprint, Flag, Gauge, Layers, ListChecks, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import type { ChallengePlan } from '@/lib/challenge-plans-api';
import { MarketStudy } from './market-study';
import { PublicPricing } from './public-pricing';
import { ThemeToggle } from "@/components/theme-toggle";
import styles from './public-landing.module.css';

const nav = [['Home','home'],['Challenges','challenges'],['How It Works','how-it-works'],['Trading Rules','rules'],['FAQ','faq']];
const steps = [
  {Icon: Compass,title:'Choose Your Challenge',copy:'Compare formats and pick a starting account size.'},
  {Icon: CreditCard,title:'Complete Your Purchase',copy:'Sign in and review the plan in the challenge store.'},
  {Icon: ShieldCheck,title:'Trade Within the Rules',copy:'Follow the targets and limits attached to your plan.'},
  {Icon: Flag,title:'Progress Through Evaluation',copy:'Track your progress against the evaluation criteria.'},
];
const questions = [
 ['What is ASSETS FUNDED?', 'A trading platform where you can select a challenge, review its rules and follow your account’s progress.'],
 ['How do trading challenges work?', 'Choose a plan in the challenge store. Your account dashboard brings together the trading account, its rules and evaluation progress.'],
 ['What is the difference between 1-Step and 2-Step challenges?', 'The names identify the evaluation format. Compare the rules attached to each plan. Detailed stage progression requires business confirmation.'],
 ['What is Instant Funding?', 'Instant Funding is a separate challenge format in the store. Eligibility and activation timing require business confirmation.'],
 ['How do I purchase a challenge?', 'Sign in, open the challenge store and select a plan to review its fee and purchase details.'],
 ['What are the trading rules?', 'Rules belong to the selected plan. Review its configured targets and risk limits in the comparison and the challenge store.'],
 ['How can I access my trading account?', 'Sign in and open Accounts in your dashboard to view your trading accounts.'],
];
function Brand(){return <a href="#home" aria-label="ASSETS FUNDED home" className="brand"><Image src="/images/assets-funded-landing.webp" width={320} height={187} alt="ASSETS FUNDED" unoptimized/></a>;}
function Explore(){return <a className="primary" href="#challenges">Explore Challenges <ArrowRight size={17}/></a>;}
export default function LandingPage({catalog}:{catalog:ChallengePlan[]|null}){
  const router=useRouter();
  const {user,loading}=useAuth();
  const [menu,setMenu]=useState(false);
  const [open,setOpen]=useState<number|null>(0);
  const toggle=useRef<HTMLButtonElement>(null);
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(!loading && user) router.push('/dashboard');},[user,loading,router]);
  useEffect(()=>{
    const page = root.current;
    if (!page || !('IntersectionObserver' in window)) return;

    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('entered');
        reveal.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    page.querySelectorAll('.reveal, .pricing h2, .final h2, .steps article').forEach(el => reveal.observe(el));

    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-moving', entry.isIntersecting);
      }
    });
    page.querySelectorAll('.hero, .terminal').forEach(el => visibility.observe(el));
    const syncVisibility = () => page.toggleAttribute('data-background', document.hidden);
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      reveal.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  },[]);
  return <div ref={root} className={styles.page} id="home">
    <a href="#main" className="skip">Skip to content</a>
    <div className="announcement"><span className="dot"/> Explore the trading challenge lineup <a href="#challenges">View challenges <ArrowUpRight size={13}/></a></div>
    <header onKeyDown={e=>{if(menu && e.key==='Escape'){setMenu(false);toggle.current?.focus();}}}><div className="wrap bar">
      <Brand/><nav aria-label="Main navigation">{nav.map(([label,id])=><a href={'#'+id} key={id}>{label}</a>)}</nav>
      <div className="actions"><Link href="/login">Login</Link><Link className="primary" href="/register">Get Started <ArrowUpRight size={16}/></Link><ThemeToggle/><button ref={toggle} aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} aria-controls="mobile-links" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div>
    </div><div id="mobile-links" className={'mobileMenu '+(menu?'opened':'')} inert={!menu}><nav aria-label="Mobile navigation">{nav.map(([label,id])=><a href={'#'+id} key={id} onClick={()=>setMenu(false)}>{label}</a>)}</nav></div></header>
    <main id="main"><section className="hero">
      <svg className="network" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        {[[[42,90],[105,54],[155,115],[232,78]],[[474,290],[539,231],[606,257],[649,201]],[[788,44],[846,75],[907,39],[976,110]]].map((points, layer) => (
          <g key={layer}>
            <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth=".7"/>
            {points.map(([x,y]) => <circle key={x} cx={x} cy={y} r={1.6 + layer * .35} fill="currentColor"/>)}
          </g>
        ))}
      </svg><div className="wrap heroGrid">
      <div className="intro"><span className="eyebrow">Proprietary trading challenges</span>
      <h1>Trade your skill.<br/><em>Unlock your<br/>potential.</em></h1>
      <p>Take on trading challenges, demonstrate your skills, and progress through a structured trading evaluation.</p>
      <div className="buttons"><Explore/><a className="secondary" href="#how-it-works">How It Works <ChevronDown size={16}/></a></div></div>
      <figure className="study"><div className="studyHead"><span><i/>Market study</span><ChartCandlestick size={19}/></div><MarketStudy/><figcaption><span>FIG. 01 / CANDLE STRUCTURE</span><span>ILLUSTRATION</span></figcaption></figure>
    </div></section>
    <div className="rail"><div className="wrap">{[[Layers,'Challenge formats'],[ShieldCheck,'Plan-specific rules'],[Gauge,'Performance tracking']].map(([Icon,label])=>{const Symbol=Icon as typeof Layers;return <span key={String(label)}><Symbol size={20}/>{String(label)}</span>;})}</div></div>
    <PublicPricing catalog={catalog}/>
    <section className="band soft" id="how-it-works"><div className="wrap reveal"><span className="eyebrow">How it works</span><h2>From selection to evaluation<span>.</span></h2>
      <div className="steps">{steps.map(({Icon,title,copy},i)=><article key={title}><div><Icon/><small>0{i+1}</small></div><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
    <section className="band" id="rules"><div className="wrap showcase reveal"><div><span className="eyebrow">Why Assets Funded</span><h2>Your trading workspace<span>.</span></h2>
      {[[ListChecks,'Transparent challenge rules','Review the targets and limits configured for your plan.'],[ChartCandlestick,'Trading interface','Access charts, positions and order history from your trading account.'],[Fingerprint,'Personal dashboard','Follow your challenge progress and manage your accounts in one place.']].map(([Icon,title,copy])=>{const Symbol=Icon as typeof Layers;return <article className="feature" key={String(title)}><Symbol/><div><h3>{String(title)}</h3><p>{String(copy)}</p></div></article>;})}</div>
      <figure className="terminal"><div className="studyHead"><span><i/>Platform preview</span><small>ILLUSTRATION</small></div><h3>Trading workspace</h3><MarketStudy compact/><figcaption><CircleCheck size={16}/> Account overview <span>Positions · Orders</span></figcaption></figure>
    </div></section>
    <section className="band soft" id="faq"><div className="wrap faq reveal"><div><span className="eyebrow">FAQ</span><h2>Common questions<span>.</span></h2><Link href="/contact">Contact support <ArrowUpRight size={16}/></Link></div><div>{questions.map(([q,a],i)=><div className="question" key={q}><h3><button aria-expanded={open===i} aria-controls={'answer-'+i} onClick={()=>setOpen(open===i?null:i)}>{q}<ChevronDown size={17}/></button></h3><div id={'answer-'+i} className={'answer '+(open===i?'opened':'')} inert={open!==i}><div><p>{a}</p></div></div></div>)}</div></div></section>
    <section className="final"><div className="wrap"><h2>Your trading journey<br/>starts here.</h2><div className="buttons"><Explore/><Link className="secondary" href="/register">Create Account <ArrowUpRight size={16}/></Link></div></div></section></main>
    <footer><div className="wrap footer"><Brand/><div><b>Navigation</b><a href="#challenges">Challenges</a><a href="#how-it-works">How It Works</a><a href="#rules">Trading Rules</a></div><div><b>Support</b><Link href="/contact">Contact</Link><a href="mailto:support@assetsfunded.com">support@assetsfunded.com</a></div><div><b>Legal</b><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/risk-disclosure">Risk Disclosure</Link></div></div></footer>
  </div>;
}
