import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, ArrowRight, Leaf, Menu, X, Phone, MapPin, Mail, Heart, Sparkles, ChevronDown, Plus, Minus, Sun, Moon } from 'lucide-react';
import './styles.css';
import { photos, reels } from './media';
import { pages, pageHref } from './pages';

const treatments = [
  { name: 'Hot stone therapy', category: 'Deep relaxation', text: 'Let the warmth of smooth, heated stones melt away tension. A deeply comforting treatment to ease muscle stiffness and restore your sense of balance.', img: '/media/photo-42.webp', tag: 'A moment of calm' },
  { name: 'Aromatherapy massage', category: 'Mind & body', text: 'Beautifully blended essential oils and gentle massage come together to soothe your senses, release everyday stress and leave you feeling like yourself again.', img: '/media/photo-64.webp', tag: 'Breathe. Unwind. Reset.' },
  { name: 'Facials', category: 'Natural radiance', text: 'Give your skin the care it deserves. Our personalised facials cleanse, hydrate and nourish with Elemental Herbology, for a fresh, naturally radiant complexion.', img: '/media/photo-19.webp', tag: 'Your natural glow' },
  { name: 'Reflexology', category: 'Restore balance', text: 'A gentle, focused treatment using pressure points on the feet to encourage relaxation and support your overall sense of wellbeing.' },
  { name: 'Pregnancy massage', category: 'Care for two', text: 'A nurturing treatment tailored to expectant mothers. Gentle techniques offer comfort, ease everyday tension and create a little space to rest.' },
  { name: 'Full body exfoliation', category: 'Refresh & renew', text: 'Revitalise your skin with an indulgent exfoliating treatment that buffs away dead skin cells, leaving your body feeling silky smooth and beautifully refreshed.' },
  { name: 'Sports massage', category: 'Recover & recharge', text: 'Targeted massage to release built-up muscle tension, support flexibility and ease soreness. Thoughtful care for active bodies, whatever your pace.' }
];
function MediaGallery() {
  const [tab, setTab] = useState('photos');
  const [photoCount, setPhotoCount] = useState(8);
  const [reelCount, setReelCount] = useState(4);
  const isPhotos = tab === 'photos';
  const items = isPhotos ? photos : reels;
  const count = isPhotos ? photoCount : reelCount;
  return <section className="gallery section" id="gallery">
    <div className="section-heading"><div><div className="eyebrow">A LITTLE LOOK INSIDE</div><h2>Our space. Your escape.</h2></div></div>
    <div className="gallery-tabs" role="group" aria-label="Choose photos or reels"><button className={isPhotos ? 'active' : ''} aria-pressed={isPhotos} onClick={() => setTab('photos')}>Photos <span>{photos.length}</span></button><button className={!isPhotos ? 'active' : ''} aria-pressed={!isPhotos} onClick={() => setTab('reels')}>Reels <span>{reels.length}</span></button></div>
    <div className={`gallery-grid ${isPhotos ? '' : 'gallery-reels'}`} key={tab}>{items.slice(0, count).map(item => <figure key={item.src}>{isPhotos ? <a href={item.src} target="_blank" rel="noreferrer" aria-label={`View full photo: ${item.alt}`}><img src={item.src} alt={item.alt} loading="lazy" width="400" height="500"/></a> : <video controls playsInline preload="none" poster={item.poster} aria-label={item.title}><source src={item.src} type="video/mp4"/>Your browser does not support embedded video. <a href={item.src}>Watch {item.title}</a></video>}<figcaption>{isPhotos ? item.alt : item.title}</figcaption></figure>)}</div>
    <div className="gallery-bottom"><p aria-live="polite">Showing {Math.min(count, items.length)} of {items.length} {tab}</p>{count < items.length && <button className="button" onClick={() => isPhotos ? setPhotoCount(photoCount + 12) : setReelCount(reelCount + 4)}>More {tab} <Plus size={16}/></button>}</div>
  </section>;
}
function SectionDivider({ landscape = false }) {
  return <div className={`section-divider ${landscape ? 'divider-landscape' : 'divider-botanical'}`} aria-hidden="true"><svg viewBox="0 0 1200 120" fill="none" focusable="false">{landscape ? <><path d="M0 94C180 94 210 26 410 48S700 114 870 61 1090 25 1200 45V120H0Z" fill="currentColor" opacity=".12"/><path d="M0 98C230 108 300 43 500 66S880 118 1200 50" stroke="currentColor" strokeWidth="1.5"/><path d="M0 113C220 74 350 109 590 93S980 39 1200 80" stroke="currentColor" opacity=".4"/></> : <><path d="M40 69C200 43 326 93 490 65M710 65C874 93 1000 43 1160 69" stroke="currentColor" opacity=".4"/><g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M553 96C580 80 602 53 630 21M583 71C558 76 548 61 545 48 566 47 581 56 583 71ZM597 57C594 36 605 24 617 18 626 35 616 50 597 57ZM606 48C627 49 642 39 650 26 628 22 612 32 606 48ZM570 84C587 91 606 87 616 75 596 64 580 72 570 84Z"/></g><circle cx="520" cy="66" r="2" fill="currentColor"/><circle cx="680" cy="66" r="2" fill="currentColor"/></>}</svg></div>;
}
function Brand({ badge = false }) {
  return <a href="#home" className={badge ? 'brand' : 'brand brand-primary'} aria-label="TimeHolistics home"><img src={badge ? '/logo-badge.png' : '/logo-primary.webp'} alt="Time Holistics Wellness — Breezy Acre"/></a>;
}
function MenuToggle({ open, toggle }) {
  return <button className={`menu-toggle ${open ? 'open' : ''}`} onClick={toggle} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}><span className="menu-icon"><i/><i/><i/></span><span className="menu-label">{open ? 'Close' : 'Menu'}</span></button>;
}
function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => {
      let saved;
      try { saved = localStorage.getItem('timeholistics-theme'); } catch {}
      if (saved !== 'light' && saved !== 'dark') {
        const next = preference.matches ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        setTheme(next);
      }
    };
    preference.addEventListener('change', syncTheme);
    return () => preference.removeEventListener('change', syncTheme);
  }, []);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          target.classList.remove('reveal-pending');
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.08 });
    const syncMotion = () => {
      observer.disconnect();
      document.querySelectorAll('.reveal-pending').forEach(element => element.classList.remove('reveal-pending'));
      if (preference.matches) return;
      document.querySelectorAll('.intro, .treatment-card, .ritual, .brands, .gallery, .contact, .section-divider, .escape-strip figure').forEach(element => {
        if (element.getBoundingClientRect().top >= window.innerHeight) {
          element.classList.add('reveal-pending');
          observer.observe(element);
        }
      });
    };
    syncMotion();
    preference.addEventListener('change', syncMotion);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', syncMotion);
      document.querySelectorAll('.reveal-pending').forEach(element => element.classList.remove('reveal-pending'));
    };
  }, []);
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem('timeholistics-theme', next); } catch {}
  };
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [subject, setSubject] = useState('');
  const [formNotice, setFormNotice] = useState(false);
  const enquire = (name) => { setSubject(name); document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); };
  const book = () => {
    const button = [...document.querySelectorAll('body > button')].find(el => el.textContent === 'Book now');
    if (button) button.click();
    else window.open('https://bookting.co.uk/book/timeholistics', '_blank', 'noopener,noreferrer');
  };
  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = `Name: ${data.get('name')}\nPhone: ${data.get('phone')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    window.location.href = `mailto:enquiries@timeholistics.co.uk?subject=${encodeURIComponent(subject || 'Website enquiry')}&body=${encodeURIComponent(body)}`;
    setFormNotice(true);
  };
  return <>
    <div className="announcement">A little time for you. A lasting feeling of wellbeing. <Leaf size={12}/></div>
    <header className="header"><div className="nav-wrap"><Brand/><nav className={menu ? 'open' : ''} aria-label="Main navigation">{[['Home','home'],['Our story','about'],['Treatments','treatments'],['Photos & reels','gallery'],['Get in touch','contact']].map(([text,id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{text}</a>)}</nav><button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="button nav-book" onClick={book}>Book your time <ArrowUpRight size={16}/></button><MenuToggle open={menu} toggle={() => setMenu(!menu)}/></div></header>
    <main>
      <section className="hero" id="home"><div className="hero-copy"><h1>A little time.<br/>A deeper <em>balance.</em></h1><p>Massage, skincare and sauna. A little time for you.</p><div className="hero-actions"><button className="button" onClick={book}>Find your moment <ArrowUpRight size={17}/></button><a className="text-link" href="#treatments">Explore treatments <ArrowRight size={16}/></a></div><a className="hero-location" href="https://www.google.com/maps/dir/?api=1&destination=TimeHolistics%2C+Breezy+Acre%2C+NR10+4ED" target="_blank" rel="noreferrer"><MapPin size={18}/><span>TimeHolistics, Breezy Acre, NR10 4ED — Get directions</span><ArrowUpRight size={15}/></a></div><div className="hero-image"><img src="/media/photo-52.webp" alt="Inside the TimeHolistics sauna at Breezy Acre" fetchPriority="high"/><div className="image-shade"/><div className="image-caption"><span>A SPACE TO SIMPLY BE</span><p>Leave the everyday<br/>at the door.</p></div></div><a className="scroll-hint" href="#about"><ChevronDown size={16}/> A calmer you starts here</a></section>
      <div className="values-strip"><span><Leaf/> Naturally inspired</span><i/><span><Heart/> Care that’s personal</span><i/><span><Sparkles/> Balance from within</span></div>
      <section className="escape-strip" aria-label="A glimpse of TimeHolistics"><figure><img src="/media/photo-48.webp" alt="The barrel sauna tucked into the garden" loading="lazy"/><figcaption><a href="/sauna/">Switch off. ↗</a></figcaption></figure><figure><video autoPlay muted loop controls playsInline preload="metadata" poster="/media/reel-15.webp" aria-label="A restorative massage at TimeHolistics"><source src="/media/reel-15.mp4" type="video/mp4"/>Your browser does not support video.</video><figcaption>Let go.</figcaption></figure><figure><img src="/media/photo-36.webp" alt="The outdoor plunge tub surrounded by greenery" loading="lazy"/><figcaption>Feel refreshed.</figcaption></figure></section>
      <section className="intro section" id="about"><div><div className="eyebrow">WELCOME TO TIMEHOLISTICS</div><h2>More than a treatment.<br/><span>Time to reconnect.</span></h2><img className="intro-img" src="/media/photo-55.webp" alt="A TimeHolistics towel at the sauna in Breezy Acre" loading="lazy"/></div><div className="intro-copy"><img className="intro-landscape" src="/media/photo-05.webp" alt="The sauna garden and outdoor relaxation space at Breezy Acre" loading="lazy"/><p>Your quiet escape at Breezy Acre. Personal treatments, warm saunas and space to breathe.</p><a href="#treatments" className="text-link">Find your treatment <ArrowUpRight size={17}/></a></div></section>
      <section className="treatments section" id="treatments"><div className="section-heading"><div><div className="eyebrow">YOUR WELLBEING, YOUR WAY</div><h2>Find what feels good.</h2></div></div><div className="treatment-grid">{treatments.slice(0,3).map((t,i) => <article className="treatment-card" key={t.name}><div className={`treatment-image treatment-image-${i}`}><img src={t.img} alt={t.name} loading="lazy"/><span>{t.tag}</span><button onClick={() => enquire(t.name)} aria-label={`Enquire about ${t.name}`}><ArrowUpRight size={21}/></button></div><div className="card-category">{t.category}</div><h3><a href={pageHref(t.name)}>{t.name}</a></h3><a className="text-link" href={pageHref(t.name)}>Explore treatment <ArrowRight size={15}/></a></article>)}</div><div className="more-treatments"><div className="more-label"><Leaf size={28}/><h3>More ways to<br/>feel your best.</h3><p>Care for every season of you.</p><img className="more-img" src="/media/photo-56.webp" alt="Relaxing in the TimeHolistics sauna" loading="lazy"/></div><div className="accordion">{treatments.slice(3).map((t,i) => <div className="accordion-item" key={t.name}><button aria-expanded={expanded === i} onClick={() => setExpanded(expanded === i ? null : i)}><span>{t.name}</span><small>{t.category}</small>{expanded === i ? <Minus size={18}/> : <Plus size={18}/>}</button>{expanded === i && <div className="accordion-content"><p>{t.text}</p><a className="text-link" href={pageHref(t.name)}>Explore this treatment <ArrowUpRight size={16}/></a></div>}</div>)}</div></div></section>
      <SectionDivider/>
      <section className="ritual"><div className="ritual-image"><img src="/media/photo-01.webp" alt="Elemental Herbology products used at TimeHolistics" loading="lazy"/></div><div className="ritual-copy"><div className="eyebrow">GOOD FOR YOU. THOUGHTFULLY CHOSEN.</div><h2>Nature’s goodness.<br/>Expertly delivered.</h2><p>Botanical skincare by Elemental Herbology. Thoughtfully chosen for your skin.</p><div className="ritual-details"><img src="/media/photo-58.webp" alt="Elemental Herbology skincare in the garden" loading="lazy"/><img src="/media/photo-07.webp" alt="Skincare essentials in our treatment room" loading="lazy"/></div><a className="text-link" href="https://www.elementalherbology.com/" target="_blank" rel="noreferrer">Meet Elemental Herbology <ArrowUpRight size={16}/></a></div></section>
      <section className="brands section"><div className="eyebrow">ONLY THE BEST, FOR YOU</div><div className="brand-grid"><a href="https://www.elementalherbology.com/" target="_blank" rel="noreferrer"><span className="elemental">elemental<br/><b>herbology</b></span><p>Five-element skincare</p></a><a href="https://elimspaproducts.co.uk/" target="_blank" rel="noreferrer"><span className="elim">elim<small>MEDIHEEL</small></span><p>Expert pedicure care</p></a><a href="https://www.biosculpturegel.com/" target="_blank" rel="noreferrer"><span className="bio">BIO SCULPTURE<small>THE ORIGINAL GEL</small></span><p>Beautiful, healthy nails</p></a><a href="https://beautifulbrowsandlashes.com/collections/lash-bomb/products/lash-bomb-pack-step-1-2-and-3" target="_blank" rel="noreferrer"><span className="lash">LASH BOMB<small>BEAUTIFUL BROWS & LASHES</small></span><p>Naturally lifted lashes</p></a></div></section>
      <MediaGallery/>
      <section className="pause"><img className="pause-bg" src="/media/photo-31.webp" alt="" aria-hidden="true"/><Leaf size={34}/><div className="eyebrow">A GENTLE REMINDER</div><h2>You can’t pour from an empty cup.<br/><span>Make a little time for you.</span></h2><button className="button button-light" onClick={book}>Book your moment of calm <ArrowUpRight size={17}/></button></section>
      <SectionDivider landscape/>
      <section className="contact section" id="contact"><div className="contact-copy"><div className="eyebrow">LET’S MAKE TIME</div><h2>Your next chapter<br/>of <em>feeling good.</em></h2><p>Ready for a little time out? Let’s find your treatment.</p><a href="tel:07767780917"><Phone size={18}/><span><small>GIVE US A CALL</small>07767 780917</span></a><a href="mailto:enquiries@timeholistics.co.uk"><Mail size={18}/><span><small>DROP US A NOTE</small>enquiries@timeholistics.co.uk</span></a><a className="contact-address" href="https://www.google.com/maps/dir/?api=1&destination=TimeHolistics%2C+Breezy+Acre%2C+NR10+4ED" target="_blank" rel="noreferrer"><MapPin size={18}/><span><small>FIND YOUR QUIET ESCAPE</small>TimeHolistics, Breezy Acre, NR10 4ED — Get directions</span></a></div><form onSubmit={submit}><div className="form-row"><label>Full name<input name="name" autoComplete="name" required placeholder="Your name"/></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="Your phone number"/></label></div><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>What can we help with?<select required value={subject} onChange={e => setSubject(e.target.value)}><option value="" disabled>Select a treatment or subject</option>{['Products',...treatments.map(t => t.name),'Other'].map(name => <option key={name}>{name}</option>)}</select></label><label>Your message<textarea name="message" rows="4" required placeholder="Tell us a little about what you have in mind…"/></label><div className="form-bottom"><small>Your details are only used to respond to your enquiry.</small><button className="button" type="submit">Prepare email <ArrowUpRight size={17}/></button></div><p className="form-note" role="status">{formNotice ? 'Your email app has been opened with your enquiry. Please press send there to deliver your message. If it didn’t open, email enquiries@timeholistics.co.uk.' : 'This form opens your email app with your message ready to send.'}</p></form></section>
    </main><footer><div className="footer-services" aria-label="Treatments and sauna">{pages.map(page => <a key={page.slug} href={`/${page.slug}/`}>{page.name} <ArrowUpRight size={14}/></a>)}</div><div className="footer-top"><Brand badge/><p>A little time for you.<br/>Relaxation, the holistic way.</p><a href="#home" className="back-top">Back to the top <ArrowUpRight size={17}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} TimeHolistics. All rights reserved.</span><div><a href="https://timeholistics.co.uk/privacypolicy.php">Privacy policy</a><a href="https://timeholistics.co.uk/cookies.php">Cookies</a><a href="#contact">Contact</a></div><span>Thoughtfully caring for you.</span></div></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
