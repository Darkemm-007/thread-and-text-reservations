import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShoppingBag, Menu, Search, SlidersHorizontal, Plus, Minus, ArrowLeft, MessageCircle } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { addToBag, filterProducts, money, products, reservationError, reservationMessage, subtotal, whatsappUrl, WHATSAPP_DISPLAY, sampleFinishingPieces, sampleEnquiryMessage, updatesMessage, type BagLine, type ReservationDetails } from "@/lib/venora";

type CollectionSearch = { category?: string; q?: string; sort?: string; max?: number };
export const Route = createFileRoute("/")({
  validateSearch: (raw: Record<string, unknown>): CollectionSearch => ({
    ...(typeof raw['category'] === 'string' ? { category: raw['category'] } : {}),
    ...(typeof raw['q'] === 'string' ? { q: raw['q'] } : {}),
    ...(typeof raw['sort'] === 'string' ? { sort: raw['sort'] } : {}),
    ...(raw['max'] !== undefined && Number.isFinite(Number(raw['max'])) ? { max: Number(raw['max']) } : {}),
  }),
  head: () => ({ meta: [
    { title: "House of Venora — Your style, your size, your confidence." },
    { name: "description", content: "Discover the House of Venora collection. Choose your pieces and request a clothing reservation through WhatsApp." },
    { property: "og:title", content: "House of Venora" },
    { property: "og:description", content: "Your style, your size, your confidence. Reserve your favourites through WhatsApp." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "theme-color", content: "#f7efe4" },
  ] }),
  component: Index,
});
const categories = ["All", "Tops", "Dresses", "Bottoms", "Jackets"];
function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const active = categories.includes(search.category ?? '') ? search.category ?? 'All' : 'All';
  const query = search.q ?? '';
  const sort = ['low', 'high'].includes(search.sort ?? '') ? search.sort ?? 'newest' : 'newest';
  const max = search.max === undefined ? undefined : Math.max(0, search.max);
  const [bag, setBag] = useState<BagLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [stage, setStage] = useState<'bag' | 'details' | 'review'>('bag');
  const [details, setDetails] = useState<ReservationDetails>({ name: '', fulfilment: 'Delivery', location: '', notes: '' });
  const [error, setError] = useState('');
  const [updatesName, setUpdatesName] = useState('');
  const [year, setYear] = useState('2026');
  const [copied, setCopied] = useState(false);
  useEffect(() => { setYear(String(new Date().getFullYear())); }, []);
  const list = filterProducts(active, query, sort, max);
  const total = subtotal(bag);
  const count = bag.reduce((sum, line) => sum + line.qty, 0);
  const updateSearch = (patch: CollectionSearch) => { void navigate({ to: '.', search: prev => ({ ...prev, ...patch }), replace: true, resetScroll: false }); };
  const chooseCategory = (category: string) => { updateSearch({ category }); setMenuOpen(false); };
  const openBag = () => { setStage('bag'); setError(''); setCartOpen(true); };
  const add = (id: number) => { setBag(prev => addToBag(prev, id)); openBag(); };
  const changeLine = (id: number, patch: Partial<BagLine>) => { setBag(prev => prev.map(l => l.productId === id ? { ...l, ...patch } : l)); setError(''); setCopied(false); };
  const updateDetails = (patch: Partial<ReservationDetails>) => { setDetails(prev => ({ ...prev, ...patch })); setError(''); };
  const message = stage === 'review' && !reservationError(bag, details) ? reservationMessage(bag, details) : '';
  return <>
    <div className="announcement">Complimentary delivery on orders over GH₵500 · Accra &amp; nationwide</div>
    <header>
      <a className="brand" href="#" aria-label="House of Venora home" onClick={() => chooseCategory('All')}><div className="monogram" aria-hidden="true">HV</div><div><div className="brand-name">House of Venora</div><div className="tagline">Your style, your size, your confidence.</div></div></a>
      <nav className={`nav ${menuOpen ? 'show' : ''}`} aria-label="Main navigation" id="main-nav">
        <a href="#collection" onClick={() => chooseCategory('All')}>Shop all</a><a href="#collection" onClick={() => chooseCategory('Dresses')}>Dresses</a><a href="#collection" onClick={() => chooseCategory('Tops')}>Tops</a><a href="#accessories" onClick={() => setMenuOpen(false)}>Jewelry &amp; accessories</a><a href="#story" onClick={() => setMenuOpen(false)}>Our story</a>
      </nav>
      <div className="actions"><button className="icon-btn" aria-label={`Open shopping bag (${count} items)`} onClick={openBag}><ShoppingBag size={23}/><span className="count" aria-hidden="true">{count}</span></button><button className="icon-btn menu-btn" aria-label="Menu" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}><Menu size={24}/></button></div>
    </header>
    <main>
      <section className="hero"><div className="hero-inner"><div className="eyebrow">New arrivals · The Venora edit</div><h1>House of Venora</h1><p>Your style, your size, your confidence.</p><div className="ornament" aria-hidden="true">✦</div><a className="primary" href="#collection" onClick={() => chooseCategory('All')}>Discover the collection</a></div></section>
      <section className="section" id="collection">
        <div className="section-head"><div><h2>The Collection</h2><p className="sub" aria-live="polite">{list.length} {list.length === 1 ? 'piece' : 'pieces'} to fall in love with</p></div><p className="sub">Thoughtfully selected. Beautifully you.</p></div>
        <div className="toolbar"><div className="search-wrap"><span><Search size={18}/></span><ClientOnly fallback={<div className="search-field-placeholder">Search products...</div>}><input type="search" placeholder="Search products..." aria-label="Search products" value={query} onChange={e => updateSearch({ q: e.target.value })}/></ClientOnly></div><select aria-label="Sort products" value={sort} onChange={e => updateSearch({ sort: e.target.value })}><option value="newest">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select><button className={`filter-btn ${max !== undefined ? 'selected' : ''}`} aria-expanded={filtersOpen} aria-controls="price-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={16}/> Filters{max !== undefined ? ' · 1' : ''}</button></div>
        {filtersOpen && <div className="price-filters" id="price-filters"><label htmlFor="max-price">Maximum price (GH₵)</label><input id="max-price" type="number" min="0" step="1" placeholder="Any price" value={max ?? ''} onChange={e => { if (!e.target.value) { void navigate({ to: '.', search: prev => { const { max: _max, ...rest } = prev; return rest; }, replace: true, resetScroll: false }); } else updateSearch({ max: Number(e.target.value) }); }}/><button className="text-btn" onClick={() => { void navigate({ to: '.', search: {}, replace: true, resetScroll: false }); }}>Clear all filters</button></div>}
        <div className="categories">{categories.map(category => <button key={category} className={`chip ${active === category ? 'active' : ''}`} aria-pressed={active === category} onClick={() => chooseCategory(category)}>{category === 'All' ? 'All pieces' : category}</button>)}</div>
        <div className="products">{list.length ? list.map(p => <article className="product" key={p.id}><div className="product-image"><span className="label">{p.tag || p.category}</span><div className="shape" aria-hidden="true"/><button className="quick-add" aria-label={`Add ${p.name} to bag`} onClick={() => add(p.id)}>＋ Add to bag</button></div><div className="product-info"><h3>{p.name}</h3><p>{p.category}</p><p className="price">{money(p.price)}</p></div></article>) : <div className="empty"><p>No pieces found. Try another search.</p><button className="text-btn" onClick={() => { void navigate({ to: '.', search: {}, replace: true, resetScroll: false }); }}>Clear all filters</button></div>}</div>
      </section>
      <section className="section finishing-section" id="accessories">
        <div className="section-head"><div><div className="eyebrow">The finishing touches</div><h2>Jewelry &amp; Accessories</h2><p className="sub">A little detail. A whole lot of you.</p></div><p className="sub">Explore available pieces with us on WhatsApp.</p></div>
        <div className="finishing-grid">
          <article className="finishing-card"><div className="finishing-art jewelry-art" aria-hidden="true"><div className="jewelry-ring ring-one"/><div className="jewelry-ring ring-two"/><span className="jewelry-spark">✦</span></div><div className="finishing-copy"><h3>Jewelry</h3><p>Find the finishing touch for your look. Ask us for available styles, prices and details.</p><a className="primary" href={whatsappUrl('Hello House of Venora! I would like to reserve jewelry. Please share your available pieces, photos and prices so I can choose.')} target="_blank" rel="noopener noreferrer">Enquire about jewelry</a></div></article>
          <article className="finishing-card"><div className="finishing-art accessories-art" aria-hidden="true"><div className="accessory-handle"/><div className="accessory-bag"><span>HV</span><div className="accessory-clasp"/></div></div><div className="finishing-copy"><h3>Accessories</h3><p>Complete your outfit with a detail that feels like you. Ask us what’s available to reserve.</p><a className="primary" href={whatsappUrl('Hello House of Venora! I would like to reserve accessories. Please share your available pieces, photos and prices so I can choose.')} target="_blank" rel="noopener noreferrer">Enquire about accessories</a></div></article>
        </div>
        <div className="sample-heading"><h3>The sample edit</h3><p className="sub">Fictional styling concepts — prices and availability are not confirmed.</p></div>
        <div className="sample-grid">{sampleFinishingPieces.map(piece => <article className="sample-card" key={piece.name}><div className={`sample-art sample-display-${piece.art}`} aria-hidden="true"><span className="sample-label">Sample concept</span>{piece.art === 'hoops' ? <><div className="jewelry-ring ring-one"/><div className="jewelry-ring ring-two"/></> : piece.art === 'pendant' ? <><div className="pendant-chain"/><div className="pendant-charm"/></> : piece.art === 'bag' ? <><div className="accessory-handle"/><div className="accessory-bag"><span>HV</span><div className="accessory-clasp"/></div></> : <div className="sample-scarf"/>}</div><div className="sample-copy"><p className="sample-category">{piece.category}</p><h3>{piece.name}</h3><p>{piece.description}</p><p className="sample-price">Price to be confirmed</p><a className="primary" href={whatsappUrl(sampleEnquiryMessage(piece.name))} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${piece.name}`}>Ask on WhatsApp</a></div></article>)}</div>
        <p className="finishing-note">Sample names and illustrations are fictional, not actual inventory or product photos. Ask us on WhatsApp for real pieces, photos and prices before reserving.</p>
      </section>
      <section className="section story" id="story"><div className="story-art" aria-hidden="true">H✦V</div><div className="story-copy"><div className="eyebrow">A little about us</div><h2>Style that feels like you.</h2><p>At House of Venora, we believe confidence has no size. We bring together timeless pieces, thoughtful details and effortless style so you can show up as your most confident self.</p><a className="primary" href="#collection" onClick={() => chooseCategory('All')}>Find your look</a></div></section>
      <section className="newsletter"><div className="eyebrow">The Venora letter</div><h2>A little style in your WhatsApp.</h2><p>Ask us about new arrivals, exclusive offers and more.</p><form className="subscribe" onSubmit={e => { e.preventDefault(); if (!updatesName.trim()) return; window.location.assign(whatsappUrl(updatesMessage(updatesName))); }}><ClientOnly fallback={<div className="updates-field-placeholder">Your name</div>}><input type="text" placeholder="Your name" required maxLength={80} aria-label="Your name for style updates" value={updatesName} onChange={e => setUpdatesName(e.target.value)} pattern={".*\\S.*"}/></ClientOnly><button type="submit">Sign me up</button></form><p className="signup-note">Opens WhatsApp. Send the message there to request updates.</p></section>
    </main>
    <footer><div>© {year} House of Venora. All rights reserved.</div><div><a href="#collection" onClick={() => chooseCategory('All')}>Shop</a><a href="#story">About</a><a href={whatsappUrl('Hello House of Venora! I have a question about your collection.')} target="_blank" rel="noopener noreferrer">Contact</a></div></footer>
    <Sheet open={cartOpen} onOpenChange={setCartOpen}><SheetContent className="venora-cart" side="right"><div className="cart-head"><SheetTitle>{stage === 'bag' ? 'Your shopping bag' : stage === 'details' ? 'Your reservation details' : 'Review your reservation'}</SheetTitle></div><SheetDescription className="cart-description">{stage === 'bag' ? 'Choose your requested sizes. Availability is confirmed on WhatsApp.' : stage === 'details' ? 'Tell us how you would like to receive your pieces.' : 'Send this message in WhatsApp to request your reservation.'}</SheetDescription>
      <div className="cart-body">
        {stage === 'bag' && <>{!bag.length && <p className="sub empty-bag">Your bag is waiting for something beautiful.</p>}{bag.map(line => { const p = products.find(p => p.id === line.productId); if (!p) return null; return <div className="cart-line" key={line.productId}><div className="cart-line-main"><strong>{p.name}</strong><small>{money(p.price)} each</small><label className="size-label" htmlFor={`size-${p.id}`}>Requested size</label><input id={`size-${p.id}`} className="size-input" placeholder="e.g. M, UK 12, or measurements" maxLength={60} value={line.size} onChange={e => changeLine(p.id, { size: e.target.value })}/><div className="quantity"><button aria-label={`Decrease quantity of ${p.name}`} disabled={line.qty === 1} onClick={() => changeLine(p.id, { qty: line.qty - 1 })}><Minus size={14}/></button><span aria-label={`Quantity of ${p.name}`}>{line.qty}</span><button aria-label={`Increase quantity of ${p.name}`} disabled={line.qty === 99} onClick={() => changeLine(p.id, { qty: line.qty + 1 })}><Plus size={14}/></button></div></div><div className="cart-line-end">{money(p.price * line.qty)}<button className="remove" aria-label={`Remove ${p.name}`} onClick={() => { setBag(prev => prev.filter(l => l.productId !== p.id)); setError(''); }}>Remove</button></div></div>; })}</>}
        {stage === 'details' && <form className="reservation-form" id="reservation-form" onSubmit={e => { e.preventDefault(); const problem = reservationError(bag, details); if (problem) { setError(problem); return; } setError(''); setStage('review'); }}><label htmlFor="customer-name">Your name <span aria-hidden="true">*</span></label><input id="customer-name" autoComplete="name" required maxLength={80} value={details.name} onChange={e => updateDetails({ name: e.target.value })}/><label htmlFor="fulfilment">Receive your pieces</label><select id="fulfilment" value={details.fulfilment} onChange={e => updateDetails({ fulfilment: e.target.value === 'Pickup' ? 'Pickup' : 'Delivery' })}><option value="Delivery">Delivery</option><option value="Pickup">Pickup</option></select>{details.fulfilment === 'Delivery' && <><label htmlFor="delivery-area">Delivery area or address <span aria-hidden="true">*</span></label><textarea id="delivery-area" autoComplete="street-address" required maxLength={300} rows={2} value={details.location} onChange={e => updateDetails({ location: e.target.value })}/></>}<label htmlFor="order-notes">Notes (optional)</label><textarea id="order-notes" maxLength={500} rows={3} placeholder="Colour preferences, measurements or a question…" value={details.notes} onChange={e => updateDetails({ notes: e.target.value })}/><p className="sub">Please do not include payment details. We’ll confirm availability and delivery or pickup arrangements in the chat.</p></form>}
        {stage === 'review' && <><pre className="message-preview">{message}</pre><div className="reservation-notice"><MessageCircle size={20}/><p>Your reservation is <strong>not confirmed yet</strong>. Tap below, send the message in WhatsApp, and wait for our reply. Your bag stays here while this page is open.</p></div><button className="text-btn" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); setError(''); } catch { setError('Copy is unavailable. Select the message above to copy it, or use the WhatsApp button.'); } }}>{copied ? 'Message copied' : 'Copy reservation message'}</button></>}
      </div>
      <div className="cart-bottom">{error && <p className="form-error" role="alert">{error}</p>}<div className="cart-total"><span>Subtotal</span><span>{money(total)}</span></div><p className="delivery-note">{details.fulfilment === 'Pickup' && stage !== 'bag' ? 'Pickup location and timing confirmed on WhatsApp.' : total > 500 ? 'Complimentary delivery. Final arrangements confirmed on WhatsApp.' : 'Delivery cost confirmed on WhatsApp; not included above.'}</p>
        {stage === 'bag' && <button className="checkout" disabled={!bag.length} onClick={() => { if (bag.some(l => !l.size.trim())) { setError('Please enter a requested size for every piece.'); return; } setError(''); setStage('details'); }}>Continue to reservation</button>}
        {stage === 'details' && <button className="checkout" type="submit" form="reservation-form">Review reservation</button>}
        {stage === 'review' && <a className="checkout whatsapp-checkout" href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> Reserve via WhatsApp</a>}
        {stage !== 'bag' && <button className="back-btn" onClick={() => { setStage(stage === 'review' ? 'details' : 'bag'); setError(''); setCopied(false); }}><ArrowLeft size={15}/> {stage === 'review' ? 'Edit details' : 'Back to bag'}</button>}
        <p className="business-number">WhatsApp · {WHATSAPP_DISPLAY}</p>
      </div>
    </SheetContent></Sheet>
  </>;
}
