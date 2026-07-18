import { useState, useEffect, useCallback, type ReactNode, type ReactElement } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag, Menu, X, ChevronRight, ArrowLeft,
  Plus, Minus, Check, Sparkles, Clock, Package,
  User, LogOut, ChevronDown, MapPin, Mail,
  Gift, CheckCircle2, Loader2
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

type Page = 'home' | 'collections' | 'bespoke' | 'builder' | 'product' | 'about' | 'journal'
  | 'checkout' | 'order-confirmation' | 'login' | 'register' | 'account' | 'faq'

interface Thread { id: string; name: string; color: string; price: number; story: string }
interface BeadType { id: string; name: string; pricePerBead: number; color: string; story: string }
interface BeadCount { count: number; label: string; description: string }
interface Pendant { id: string; name: string; price: number; story: string; shape: 'teardrop' | 'circle' | 'diamond' | 'square' }
interface Accent { id: string; name: string; price: number; story: string }
interface Finish { id: string; name: string }
interface Product { id: string; slug: string; name: string; price: number; material: string; image: string; story: string; category: string }
interface CartItem { id: string; name: string; price: number; qty: number; image?: string; isBespoke?: boolean }

interface BuilderState {
  step: number
  thread: Thread | null
  beadType: BeadType | null
  beadCount: number
  pendant: Pendant | null
  accents: Accent | null
  finish: Finish | null
  glowEl: string | null
}

// ═══════════════════════════════════════════════════════════════
// DATA CATALOG
// ═══════════════════════════════════════════════════════════════

const THREADS: Thread[] = [
  { id: 'silk-red', name: 'Crimson Silk', color: '#7A2020', price: 1200,
    story: 'Hand-spun on traditional wooden charkhas in Varanasi. Its deep crimson is achieved through natural madder-root dye — the same technique for three hundred years.' },
  { id: 'cotton-cream', name: 'Unbleached Cotton', color: '#C8B99A', price: 800,
    story: 'Organic long-staple cotton from family farms in Gujarat, cream-hued from its natural state. Never bleached. The softest thread in our atelier.' },
  { id: 'vermeil-chain', name: '18k Gold Vermeil Chain', color: '#8B7340', price: 2400,
    story: 'Recycled gold over sterling silver, hand-cast in our Jaipur workshop. Links individually polished to a satin finish — present, never showy.' },
]

const BEAD_TYPES: BeadType[] = [
  { id: 'rudraksh', name: 'Rudraksh', pricePerBead: 45, color: '#5C3D2E',
    story: 'Sourced from the Himalayan foothills of Nepal. Each seed is faceted naturally — no two are identical. Said to bring steadiness to a wandering mind.' },
  { id: 'rose-quartz', name: 'Rose Quartz', pricePerBead: 65, color: '#D4A0A0',
    story: 'Cut from rough stones mined in Rajasthan. Rose quartz holds pink the way a dawn holds warmth — barely there, luminous. Tumbled by hand to preserve natural inclusions.' },
  { id: 'sandalwood', name: 'Red Sandalwood', pricePerBead: 35, color: '#7A3B2E',
    story: 'Aged red sandalwood from Karnataka, hand-turned into smooth rounds. A faint, earthy scent deepens with wearing — a small daily ritual.' },
  { id: 'obsidian', name: 'Volcanic Obsidian', pricePerBead: 55, color: '#1C1C1E',
    story: 'Black obsidian from volcanic fields. Mirror-smooth. The stone that holds no ambiguity — pure, decisive dark.' },
  { id: 'labradorite', name: 'Labradorite', pricePerBead: 85, color: '#4A5060',
    story: 'Grey-blue stones from Madagascar with labradorescence — a flash of blue-green fire visible only at certain angles. Quiet until it isn\'t.' },
]

const BEAD_COUNTS: BeadCount[] = [
  { count: 21, label: '21', description: 'A personal mantra mala. Intimate, wearable daily.' },
  { count: 27, label: '27', description: 'One quarter of a full mala. Bracelet-length, or stacked.' },
  { count: 54, label: '54', description: 'Half mala for shorter practice and daily wear.' },
  { count: 108, label: '108', description: 'The sacred complete mala. 108 repetitions, one breath each.' },
]

const PENDANTS: Pendant[] = [
  { id: 'guru-bead', name: 'Rudraksh Guru Bead', price: 1400, shape: 'circle',
    story: 'A single oversized rudraksh — the teacher bead — marks the completion of 108 repetitions and the passage from one cycle to the next.' },
  { id: 'as-pendant', name: 'AS Monogram', price: 2800, shape: 'diamond',
    story: 'The Apriliha Singh monogram, hand-carved from sterling silver and finished in oxidized bronze. A mark of intention, worn closest to the heart.' },
  { id: 'quartz-drop', name: 'Rose Quartz Teardrop', price: 2200, shape: 'teardrop',
    story: 'A hand-cut teardrop of rose quartz, wrapped in a minimal gold vermeil bezel. Sits at the center like a held breath.' },
  { id: 'obsidian-shield', name: 'Obsidian Shield', price: 1800, shape: 'square',
    story: 'A faceted obsidian square in a minimal silver frame. Geometric. Grounding. Worn close.' },
]

const ACCENTS: Accent[] = [
  { id: 'gold-spacers', name: 'Vermeil Spacers (×6)', price: 480,
    story: 'Small gold vermeil discs at regular intervals — rhythm markers as much as adornment.' },
  { id: 'silk-tassel', name: 'Silk Tassel', price: 650,
    story: 'Hand-tied from Varanasi silk matching the thread. Falls below the guru bead like a brushstroke.' },
  { id: 'crystal-accents', name: 'Crystal Accents (×3)', price: 380,
    story: 'Tiny faceted crystals at the midpoints — catching light the way dust motes do, unexpectedly.' },
]

const FINISHES: Finish[] = [
  { id: 'adjustable', name: 'Adjustable Knot' },
  { id: 'fixed', name: 'Fixed Length — Chest' },
]

const PRODUCTS: Product[] = [
  { id: '1', slug: 'himalayan-rudraksh-mala', name: 'Himalayan Rudraksh Mala',
    price: 8400, material: 'Rudraksh · silk thread · sterling silver', category: 'mala',
    image: 'https://images.unsplash.com/photo-1622993361118-b6365d859ab6?w=600&h=750&fit=crop&auto=format',
    story: 'A 108-bead rudraksh mala on crimson silk. The guru bead is wrapped in oxidized silver wire, aged to a dark warmth.' },
  { id: '2', slug: 'rose-quartz-necklace', name: 'Rose Quartz Gradation Necklace',
    price: 12600, material: '18k gold vermeil · rose quartz', category: 'necklace',
    image: 'https://images.unsplash.com/photo-1695050049047-54e27a908898?w=600&h=750&fit=crop&auto=format',
    story: 'Graduated rose quartz rounds on vermeil chain, deepening in tone toward the center. A studied, quiet beauty.' },
  { id: '3', slug: 'obsidian-bracelet', name: 'Obsidian Statement Bracelet',
    price: 5200, material: 'Volcanic obsidian · oxidized silver', category: 'bracelet',
    image: 'https://images.unsplash.com/photo-1622993361096-b4aad432de63?w=600&h=750&fit=crop&auto=format',
    story: 'Twenty-one obsidian rounds on adjustable cotton, finished with a hand-cast oxidized silver clasp.' },
  { id: '4', slug: 'labradorite-collar', name: 'Labradorite Collar Necklace',
    price: 18900, material: 'Labradorite · 18k gold vermeil', category: 'necklace',
    image: 'https://images.unsplash.com/photo-1767971958465-16d986fad8df?w=600&h=750&fit=crop&auto=format',
    story: 'A close-fitting collar of labradorite — that flash of blue-green fire visible only when worn.' },
  { id: '5', slug: 'sandalwood-mala', name: 'Sandalwood Intention Mala',
    price: 6800, material: 'Red sandalwood · cotton · brass', category: 'mala',
    image: 'https://images.unsplash.com/photo-1622993361103-931175ed74ee?w=600&h=750&fit=crop&auto=format',
    story: 'Forty-five red sandalwood beads on hand-spun cotton. The scent deepens with body warmth — different each day.' },
  { id: '6', slug: 'crystal-stacking-set', name: 'Crystal Stacking Bracelet Set',
    price: 4400, material: 'Clear crystal · sterling silver', category: 'bracelet',
    image: 'https://images.unsplash.com/photo-1546608135-e5de34abc308?w=600&h=750&fit=crop&auto=format',
    story: 'Three stackable crystal bracelets — round, faceted, flat. Each different. Worn together or separately.' },
]

const BESPOKE_CATEGORIES = [
  { id: 'mala', name: 'Mala', tagline: 'A meditation made visible. Build yours, bead by bead.',
    image: 'https://images.unsplash.com/photo-1622993361118-b6365d859ab6?w=800&h=1100&fit=crop&auto=format' },
  { id: 'necklace', name: 'Necklace', tagline: 'Every necklace holds a different story against the skin.',
    image: 'https://images.unsplash.com/photo-1695050049047-54e27a908898?w=800&h=1100&fit=crop&auto=format' },
  { id: 'bracelet', name: 'Bracelet', tagline: 'The wrist carries what the mind sometimes forgets.',
    image: 'https://images.unsplash.com/photo-1622993361096-b4aad432de63?w=800&h=1100&fit=crop&auto=format' },
  { id: 'ring', name: 'Ring', tagline: 'A ring is a small declaration. Choose what you declare.',
    image: 'https://images.unsplash.com/photo-1667891453401-b2cb963b9d42?w=800&h=1100&fit=crop&auto=format' },
]

const BUILDER_STEPS = ['Thread', 'Bead', 'Count', 'Pendant', 'Accents', 'Finish']

const CRAFTSMANSHIP_FEE_PCT = 0.15

// ═══════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════

function formatINR(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

function beadPositions(count: number, cx: number, cy: number, r: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI - Math.PI / 2
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  })
}

function calcPrice(s: BuilderState): { parts: number; craft: number; total: number } {
  let parts = 0
  if (s.thread) parts += s.thread.price
  if (s.beadType) parts += s.beadType.pricePerBead * s.beadCount
  if (s.pendant) parts += s.pendant.price
  if (s.accents) parts += s.accents.price
  const craft = Math.round(parts * CRAFTSMANSHIP_FEE_PCT)
  return { parts, craft, total: parts + craft }
}

// ═══════════════════════════════════════════════════════════════
// LOGO
// ═══════════════════════════════════════════════════════════════

function Logo({ size = 88, dark = false }: { size?: number; dark?: boolean }) {
  const col = dark ? '#F4EEE3' : '#241B15'
  const s = size
  return (
    <svg width={s} height={s * 0.85} viewBox="0 0 88 75" fill="none" aria-label="Apriliha Singh — home">
      <defs>
        <path id="logoArc" d="M 6,68 A 38,38 0 0,1 82,68" />
      </defs>
      <text fill={col} fontSize="7.5" letterSpacing="3.2" fontFamily="Inter, sans-serif" fontWeight="400">
        <textPath href="#logoArc" startOffset="50%" textAnchor="middle">APRILIHA SINGH</textPath>
      </text>
      <text x="44" y="58" textAnchor="middle" fill={col} fontSize="26" fontFamily="Fraunces, Georgia, serif" fontWeight="300" fontStyle="italic">
        AS
      </text>
    </svg>
  )
}

// ═══════════════════════════════════════════════════════════════
// ASSEMBLY STAGE SVG
// ═══════════════════════════════════════════════════════════════

function AssemblyStage({ state }: { state: BuilderState }) {
  const { thread, beadType, beadCount, pendant, accents, glowEl } = state
  const cx = 200, cy = 200, r = 142
  const circ = +(2 * Math.PI * r).toFixed(1)

  const visualCount = beadCount <= 27 ? beadCount : beadCount === 54 ? 27 : 36
  const positions = beadType ? beadPositions(visualCount, cx, cy, r) : []
  const br = visualCount >= 36 ? 6 : visualCount >= 27 ? 7 : 8
  const threadCol = thread?.color ?? '#C9BBA5'
  const beadCol = beadType?.color ?? '#6E5B45'
  const pendantY = cy + r + 34

  type Shape = 'teardrop' | 'circle' | 'diamond' | 'square'
  const shapeEl: Record<Shape, ReactElement> = {
    teardrop: <path d="M0,-17 C9,-8 13,3 0,17 C-13,3 -9,-8 0,-17Z" fill={beadCol} />,
    circle:   <circle cx="0" cy="0" r="13" fill={beadCol} />,
    diamond:  <polygon points="0,-17 12,0 0,17 -12,0" fill={beadCol} />,
    square:   <rect x="-10" y="-10" width="20" height="20" fill={beadCol} transform="rotate(12)" />,
  }

  return (
    <svg viewBox="0 0 400 430" className="w-full h-full" style={{ maxHeight: 460 }} aria-label="Live mala assembly preview">
      {/* Empty state */}
      {!thread && (
        <text x="200" y="210" textAnchor="middle" fill="#C9BBA5" fontSize="12"
          fontFamily="Inter, sans-serif" letterSpacing="0.1em">
          BEGIN BY CHOOSING A THREAD
        </text>
      )}

      {/* Thread circle */}
      {thread && (
        <circle
          key={thread.id}
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={threadCol}
          strokeWidth={thread.id === 'vermeil-chain' ? 3.5 : 2}
          strokeDasharray={circ}
          strokeLinecap="round"
          className="animate-thread"
          style={{ '--thread-len': circ } as React.CSSProperties}
        />
      )}

      {/* Beads */}
      {beadType && positions.map((p, i) => (
        <circle
          key={`${beadType.id}-${i}`}
          cx={p.x} cy={p.y} r={br}
          fill={beadCol}
          style={{
            transformOrigin: `${p.x}px ${p.y}px`,
            animation: `bead-appear 0.32s ease-out ${i * 55}ms both`,
          }}
        />
      ))}

      {/* Guru bead (top, slightly larger) */}
      {beadType && (
        <circle
          key={`guru-${beadType.id}`}
          cx={cx} cy={cy - r} r={br + 3}
          fill={beadCol}
          style={{
            transformOrigin: `${cx}px ${cy - r}px`,
            animation: `bead-appear 0.4s ease-out ${visualCount * 55 + 80}ms both`,
            filter: glowEl === 'bead' ? 'drop-shadow(0 0 10px rgba(193,97,29,0.6))' : undefined,
          }}
        />
      )}

      {/* Accent: gold spacers */}
      {accents?.id === 'gold-spacers' && [0.125, 0.375, 0.625, 0.875].map((frac, i) => {
        const angle = frac * 2 * Math.PI - Math.PI / 2
        const ax = cx + r * Math.cos(angle), ay = cy + r * Math.sin(angle)
        return (
          <circle key={i} cx={ax} cy={ay} r={4.5} fill="#8B7340"
            style={{ animation: `bead-appear 0.3s ease-out ${i * 90}ms both` }} />
        )
      })}

      {/* Accent: tassel */}
      {accents?.id === 'silk-tassel' && pendant && Array.from({ length: 7 }, (_, i) => (
        <line key={i}
          x1={cx + (i - 3) * 3.5} y1={pendantY + 20}
          x2={cx + (i - 3) * 4.5} y2={pendantY + 48}
          stroke={threadCol} strokeWidth="1.5" strokeLinecap="round"
          style={{ animation: `bead-appear 0.4s ease-out ${i * 70}ms both` }}
        />
      ))}

      {/* Accent: crystal accents */}
      {accents?.id === 'crystal-accents' && [0.25, 0.5, 0.75].map((frac, i) => {
        const angle = frac * 2 * Math.PI - Math.PI / 2
        const ax = cx + r * Math.cos(angle), ay = cy + r * Math.sin(angle)
        return (
          <polygon key={i}
            points={`${ax},${ay - 6} ${ax + 4},${ay} ${ax},${ay + 6} ${ax - 4},${ay}`}
            fill="#B8CCDD" opacity={0.88}
            style={{ animation: `bead-appear 0.3s ease-out ${i * 110}ms both` }}
          />
        )
      })}

      {/* Wire from circle bottom to pendant */}
      {pendant && (
        <line
          key={`wire-${pendant.id}`}
          x1={cx} y1={cy + r} x2={cx} y2={pendantY - 16}
          stroke={threadCol}
          strokeWidth={thread?.id === 'vermeil-chain' ? 3.5 : 2}
          style={{ animation: 'thread-draw 0.35s ease-out forwards', '--thread-len': '50' } as React.CSSProperties}
        />
      )}

      {/* Pendant — use Framer Motion to avoid SVG transform + CSS animation conflict */}
      {pendant && (
        <motion.g
          key={pendant.id}
          initial={{ y: pendantY - 28, scale: 0.55, opacity: 0 }}
          animate={{ y: pendantY, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.05 }}
          style={{
            transformOrigin: `${cx}px ${pendantY}px`,
            filter: glowEl === 'pendant' ? 'drop-shadow(0 0 12px rgba(193,97,29,0.55))' : undefined,
          }}
        >
          <g transform={`translate(${cx}, 0)`}>
            {shapeEl[pendant.shape]}
          </g>
        </motion.g>
      )}

      {/* Step label */}
      {!thread && (
        <text x="200" y="395" textAnchor="middle" fill="#C9BBA5" fontSize="10"
          fontFamily="Inter, sans-serif" letterSpacing="0.06em">
          YOUR DESIGN ASSEMBLES HERE
        </text>
      )}
    </svg>
  )
}

// ═══════════════════════════════════════════════════════════════
// NAV
// ═══════════════════════════════════════════════════════════════

interface NavProps {
  onNav: (p: Page) => void
  cartCount: number
  onCartOpen: () => void
  currentPage: Page
  authUser?: AuthUser | null
  onAccountClick?: () => void
}

function Nav({ onNav, cartCount, onCartOpen, currentPage, authUser, onAccountClick }: NavProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const onDark = currentPage === 'home' && !scrolled

  const navLinks: { label: string; page: Page }[] = [
    { label: 'Collections', page: 'collections' },
    { label: 'Bespoke', page: 'bespoke' },
    { label: 'Journal', page: 'journal' },
    { label: 'About', page: 'about' },
  ]

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || currentPage !== 'home'
          ? 'bg-sand border-b border-line'
          : 'bg-transparent'
      }`}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between h-16 lg:h-20">
          {/* Left links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.slice(0, 2).map(l => (
              <button key={l.page} onClick={() => onNav(l.page)}
                className={`text-[11px] tracking-[0.1em] uppercase transition-opacity hover:opacity-60 ${
                  onDark ? 'text-cream' : 'text-ink'
                } ${currentPage === l.page ? 'opacity-60' : ''}`}>
                {l.label}
              </button>
            ))}
          </nav>

          {/* Logo — center */}
          <button onClick={() => onNav('home')} className="absolute left-1/2 -translate-x-1/2">
            <Logo size={72} dark={onDark} />
          </button>

          {/* Right links + icons */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.slice(2).map(l => (
              <button key={l.page} onClick={() => onNav(l.page)}
                className={`text-[11px] tracking-[0.1em] uppercase transition-opacity hover:opacity-60 ${
                  onDark ? 'text-cream' : 'text-ink'
                } ${currentPage === l.page ? 'opacity-60' : ''}`}>
                {l.label}
              </button>
            ))}
            <button onClick={onAccountClick} className={`transition-opacity hover:opacity-60 ${onDark ? 'text-cream' : 'text-ink'}`} aria-label={authUser ? 'Account' : 'Sign in'}>
              <User size={17} strokeWidth={1.5} />
            </button>
            <button onClick={onCartOpen} className={`relative transition-opacity hover:opacity-60 ${onDark ? 'text-cream' : 'text-ink'}`} aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-saffron text-cream text-[9px] flex items-center justify-center font-medium">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile right */}
          <div className="flex lg:hidden items-center gap-4 ml-auto">
            <button onClick={onCartOpen} className={`relative ${onDark ? 'text-cream' : 'text-ink'}`} aria-label="Cart">
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-saffron text-cream text-[9px] flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button onClick={() => setMobileOpen(true)} className={onDark ? 'text-cream' : 'text-ink'} aria-label="Open menu">
              <Menu size={22} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[60] bg-aubergine flex flex-col"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.32, 0, 0.67, 0] }}
          >
            <div className="flex justify-between items-center px-6 h-16">
              <Logo size={64} dark />
              <button onClick={() => setMobileOpen(false)} className="text-cream" aria-label="Close menu">
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>
            <nav className="flex flex-col px-8 pt-12 gap-1">
              {navLinks.map((l, i) => (
                <motion.button
                  key={l.page}
                  onClick={() => { onNav(l.page); setMobileOpen(false) }}
                  className="text-left font-display text-cream text-4xl font-light italic py-3 border-b border-bronze/30"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 + 0.1 }}
                >
                  {l.label}
                </motion.button>
              ))}
            </nav>
            <div className="mt-auto px-8 pb-12">
              <p className="text-cream/40 text-xs tracking-[0.12em] uppercase">
                Bespoke Jewelry · Jaipur
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// ═══════════════════════════════════════════════════════════════
// CART DRAWER
// ═══════════════════════════════════════════════════════════════

interface CartDrawerProps {
  open: boolean
  onClose: () => void
  items: CartItem[]
  onQtyChange: (id: string, delta: number) => void
  onCheckout?: () => void
}

function CartDrawer({ open, onClose, items, onQtyChange, onCheckout }: CartDrawerProps) {
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-ink/40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} />
          <motion.aside
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-[420px] bg-cream flex flex-col shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0, 0.67, 0] }}
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-line">
              <span className="text-[11px] tracking-[0.12em] uppercase text-bronze">Your Selection</span>
              <button onClick={onClose} className="text-ink hover:opacity-60 transition-opacity" aria-label="Close cart">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag size={32} strokeWidth={1} className="mx-auto text-line mb-4" />
                  <p className="text-bronze text-sm">Your cart is empty.</p>
                  <p className="text-bronze/60 text-xs mt-1">Begin with a bespoke design or explore the collection.</p>
                </div>
              ) : items.map(item => (
                <div key={item.id} className="flex gap-4">
                  {item.image && (
                    <div className="w-16 h-20 bg-stone shrink-0 overflow-hidden">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  {!item.image && (
                    <div className="w-16 h-20 bg-stone shrink-0 flex items-center justify-center">
                      <Sparkles size={20} className="text-bronze/50" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-ink text-sm font-medium leading-snug">{item.name}</p>
                    {item.isBespoke && <p className="text-bronze/70 text-xs mt-0.5">Bespoke · Hand-assembled</p>}
                    <p className="text-saffron text-sm mt-2">{formatINR(item.price)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <button onClick={() => onQtyChange(item.id, -1)} className="w-6 h-6 border border-line flex items-center justify-center text-bronze hover:border-bronze transition-colors" aria-label="Remove one">
                        <Minus size={10} />
                      </button>
                      <span className="text-ink text-sm w-4 text-center">{item.qty}</span>
                      <button onClick={() => onQtyChange(item.id, 1)} className="w-6 h-6 border border-line flex items-center justify-center text-bronze hover:border-bronze transition-colors" aria-label="Add one">
                        <Plus size={10} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {items.length > 0 && (
              <div className="border-t border-line px-6 py-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-bronze">Subtotal</span>
                  <span className="text-ink font-medium">{formatINR(total)}</span>
                </div>
                <p className="text-bronze/60 text-xs">Shipping and taxes calculated at checkout. Bespoke orders hand-assembled in 7–10 days.</p>
                <button onClick={onCheckout} className="w-full bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase py-4 hover:bg-ink transition-colors">
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

// ═══════════════════════════════════════════════════════════════
// FOOTER
// ═══════════════════════════════════════════════════════════════

function Footer({ onNav }: { onNav: (p: Page) => void }) {
  return (
    <footer className="bg-aubergine text-cream pt-16 pb-8">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 lg:gap-8 pb-12 border-b border-cream/10">
          <div className="lg:col-span-1">
            <Logo size={80} dark />
            <p className="text-cream/50 text-xs leading-relaxed mt-4 max-w-[200px]">
              Bespoke jewelry from our Jaipur atelier. Designed with restraint. Made with intention.
            </p>
          </div>
          {[
            { heading: 'Shop', links: [
              { label: 'Collections', page: 'collections' as Page },
              { label: 'Design Your Own', page: 'bespoke' as Page },
              { label: 'New Arrivals', page: 'collections' as Page },
            ]},
            { heading: 'Stories', links: [
              { label: 'Journal', page: 'journal' as Page },
              { label: 'About Apriliha', page: 'about' as Page },
              { label: 'Craft & Materials', page: 'journal' as Page },
            ]},
            { heading: 'Support', links: [
              { label: 'FAQ', page: 'faq' as Page },
              { label: 'Care Guide', page: 'journal' as Page },
              { label: 'Shipping & Returns', page: 'faq' as Page },
              { label: 'Contact', page: 'about' as Page },
            ]},
          ].map(col => (
            <div key={col.heading}>
              <p className="text-[10px] tracking-[0.14em] uppercase text-cream/40 mb-5">{col.heading}</p>
              <ul className="space-y-3">
                {col.links.map(l => (
                  <li key={l.label}>
                    <button onClick={() => onNav(l.page)} className="text-cream/70 text-sm hover:text-cream transition-colors">
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center pt-8 gap-4">
          <p className="text-cream/30 text-xs">© 2025 Apriliha Singh. All rights reserved.</p>
          <p className="text-cream/30 text-xs tracking-wide">Hand-crafted in Jaipur, Rajasthan</p>
        </div>
      </div>
    </footer>
  )
}

// ═══════════════════════════════════════════════════════════════
// HOMEPAGE
// ═══════════════════════════════════════════════════════════════

function HomePage({ onNav }: { onNav: (p: Page) => void }) {
  const [heroIdx, setHeroIdx] = useState(0)
  const heroes = [
    { img: 'https://images.unsplash.com/photo-1753091708764-49c2728c3152?w=1600&h=1000&fit=crop&auto=format', alt: 'Woman adorned in layered jewelry against lush green' },
    { img: 'https://images.unsplash.com/photo-1753105826968-8968b688379a?w=1600&h=1000&fit=crop&auto=format', alt: 'Editorial portrait — woman with statement jewelry' },
    { img: 'https://images.unsplash.com/photo-1722410180651-efd51636f260?w=1600&h=1000&fit=crop&auto=format', alt: "Woman's silhouette — dramatic earring detail" },
  ]
  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % heroes.length), 5000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="bg-sand">

      {/* ── Hero ─────────────────────────────────── */}
      <section className="relative h-screen min-h-[600px] flex items-end overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={heroIdx}
            src={heroes[heroIdx].img}
            alt={heroes[heroIdx].alt}
            className="absolute inset-0 w-full h-full object-cover object-top"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </AnimatePresence>
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-aubergine/80 via-aubergine/20 to-transparent" />

        <div className="relative z-10 px-6 lg:px-16 pb-16 lg:pb-24 max-w-[1440px] w-full mx-auto">
          <p className="text-cream/70 text-[10px] tracking-[0.18em] uppercase mb-4">
            Bespoke Jewelry · Jaipur Atelier
          </p>
          <h1 className="font-display text-cream font-light italic"
            style={{ fontSize: 'clamp(2.6rem, 5.5vw, 5rem)', lineHeight: 1.06, maxWidth: '14ch' }}>
            Wear the things that matter.
          </h1>
          <div className="flex flex-col sm:flex-row gap-4 mt-10">
            <button onClick={() => onNav('bespoke')}
              className="bg-cream text-ink text-[11px] tracking-[0.12em] uppercase px-8 py-4 hover:bg-sand transition-colors">
              Design Your Own
            </button>
            <button onClick={() => onNav('collections')}
              className="border border-cream/50 text-cream text-[11px] tracking-[0.12em] uppercase px-8 py-4 hover:bg-cream/10 transition-colors">
              Explore Collections
            </button>
          </div>
        </div>

        {/* Hero indicators */}
        <div className="absolute bottom-8 right-8 lg:right-16 flex gap-2 z-10">
          {heroes.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)} aria-label={`Hero slide ${i + 1}`}
              className={`w-5 h-0.5 transition-all duration-500 ${i === heroIdx ? 'bg-cream w-8' : 'bg-cream/40'}`} />
          ))}
        </div>
      </section>

      {/* ── Eyebrow bar ──────────────────────────── */}
      <div className="border-b border-line">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16 py-5 flex flex-wrap gap-8 justify-center lg:justify-between items-center">
          {['Hand-assembled in Jaipur', 'Ethically sourced stones', 'Made to your intentions', '7–10 day crafting time'].map(t => (
            <span key={t} className="text-bronze/70 text-[10px] tracking-[0.1em] uppercase">{t}</span>
          ))}
        </div>
      </div>

      {/* ── Editorial module 1: Bespoke ──────────── */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-16 py-24 lg:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div>
            <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-5">The Bespoke Atelier</p>
            <h2 className="font-display font-light italic text-ink"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3.2rem)', lineHeight: 1.1, maxWidth: '16ch' }}>
              Not chosen. Created. Piece by piece, with intention.
            </h2>
            <p className="text-bronze leading-relaxed mt-6 text-sm max-w-prose">
              Our bespoke builder lets you assemble a mala, necklace, bracelet, or ring from an atelier of individual parts — each with its own provenance, its own story. You watch it build on screen, the way a jeweler builds it in front of you, and what you make belongs only to you.
            </p>
            <button onClick={() => onNav('bespoke')}
              className="group flex items-center gap-3 mt-8 text-[11px] tracking-[0.1em] uppercase text-saffron hover:text-terracotta transition-colors">
              Begin Designing
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="relative">
            <div className="bg-stone aspect-[4/5] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1694438058376-f7af2f661ac2?w=900&h=1100&fit=crop&auto=format"
                alt="Artisan crafting jewelry in the Jaipur atelier"
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-700"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 bg-cream border border-line px-5 py-4 shadow-lg">
              <p className="text-ink text-xs font-medium">Hand-assembled</p>
              <p className="text-bronze/70 text-xs">in our Jaipur atelier</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured products ────────────────────── */}
      <section className="border-t border-line py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          <div className="flex items-end justify-between mb-12">
            <h2 className="font-display font-light italic text-ink"
              style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.4rem)', lineHeight: 1.1 }}>
              From the Archive
            </h2>
            <button onClick={() => onNav('collections')}
              className="hidden lg:flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-bronze hover:text-ink transition-colors">
              All Collections <ChevronRight size={12} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {PRODUCTS.slice(0, 3).map(p => (
              <ProductCard key={p.id} product={p} onNav={onNav} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Story / full-bleed editorial ─────────── */}
      <section className="relative overflow-hidden" style={{ height: '70vh', minHeight: 420 }}>
        <img
          src="https://images.unsplash.com/photo-1662909540324-c8c358c42aa8?w=1600&h=900&fit=crop&auto=format"
          alt="Woman in traditional Indian dress, adorned in layered jewelry"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-aubergine/60" />
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
            <p className="text-cream/60 text-[10px] tracking-[0.16em] uppercase mb-4">The Journal</p>
            <h2 className="font-display font-light italic text-cream max-w-lg"
              style={{ fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', lineHeight: 1.1 }}>
              The story of a stone begins long before it becomes jewelry.
            </h2>
            <button onClick={() => onNav('journal')}
              className="group flex items-center gap-3 mt-8 text-[11px] tracking-[0.1em] uppercase text-cream/80 hover:text-cream transition-colors">
              Read the Journal
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Stone stories ────────────────────────── */}
      <section className="bg-stone/40 py-20 lg:py-28 border-t border-line">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {[
              { img: 'https://images.unsplash.com/photo-1521133573892-e44906baee46?w=600&h=700&fit=crop&auto=format', label: 'Crystal & Quartz', copy: 'Mined in Rajasthan, tumbled in our workshop, worn against the skin. The stones we use carry a specific lineage.' },
              { img: 'https://images.unsplash.com/photo-1546608135-e5de34abc308?w=600&h=700&fit=crop&auto=format', label: 'Raw Mineral', copy: 'We source directly from single-origin suppliers who share our belief in transparency across the supply chain.' },
              { img: 'https://images.unsplash.com/photo-1598125443624-9cca7bb8c633?w=600&h=700&fit=crop&auto=format', label: 'Earth Material', copy: 'Some of our materials have been used in Indian jewelry for over a thousand years. We keep the old ways alive.' },
            ].map(s => (
              <div key={s.label}>
                <div className="bg-stone aspect-[4/5] overflow-hidden mb-5">
                  <img src={s.img} alt={s.label} className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-700" />
                </div>
                <p className="text-[10px] tracking-[0.12em] uppercase text-bronze mb-2">{s.label}</p>
                <p className="text-bronze/80 text-sm leading-relaxed">{s.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// PRODUCT CARD (shared)
// ═══════════════════════════════════════════════════════════════

function ProductCard({ product, onNav }: { product: Product; onNav: (p: Page, data?: Record<string, string>) => void }) {
  return (
    <article>
      <button onClick={() => onNav('product', { slug: product.slug })} className="group block w-full text-left">
        <div className="bg-stone aspect-[4/5] overflow-hidden mb-4">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
          />
        </div>
        <p className="text-[10px] tracking-[0.1em] uppercase text-bronze mb-1">{product.category}</p>
        <h3 className="text-ink text-sm font-medium leading-snug">{product.name}</h3>
        <p className="text-saffron text-sm mt-1">{formatINR(product.price)}</p>
      </button>
    </article>
  )
}

// ═══════════════════════════════════════════════════════════════
// COLLECTIONS PAGE
// ═══════════════════════════════════════════════════════════════

function CollectionsPage({ onNav }: { onNav: (p: Page, data?: Record<string, string>) => void }) {
  const [filter, setFilter] = useState<string>('all')
  const cats = ['all', 'mala', 'necklace', 'bracelet']
  const shown = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === filter)

  return (
    <div className="bg-sand min-h-screen pt-20 lg:pt-28">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        {/* Header */}
        <div className="py-12 lg:py-16 border-b border-line">
          <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-3">Apriliha Singh</p>
          <h1 className="font-display font-light italic text-ink" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.6rem)', lineHeight: 1.08 }}>
            The Archive
          </h1>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-6 py-6 border-b border-line">
          {cats.map(c => (
            <button key={c} onClick={() => setFilter(c)}
              className={`text-[11px] tracking-[0.1em] uppercase transition-colors pb-1 border-b ${
                filter === c ? 'border-ink text-ink' : 'border-transparent text-bronze hover:text-ink'
              }`}>
              {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
          <span className="ml-auto text-bronze/60 text-xs">{shown.length} pieces</span>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 py-12 lg:py-16">
          <AnimatePresence mode="popLayout">
            {shown.map(p => (
              <motion.div key={p.id}
                layout
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}>
                <ProductCard product={p} onNav={onNav} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bespoke CTA */}
        <div className="border-t border-line py-16 text-center">
          <p className="text-bronze text-sm mb-2">Don't see what you're looking for?</p>
          <h2 className="font-display font-light italic text-ink text-3xl mb-6">Design exactly what you mean.</h2>
          <button onClick={() => onNav('bespoke')}
            className="bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase px-10 py-4 hover:bg-ink transition-colors">
            Start Bespoke Design
          </button>
        </div>
      </div>
      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// PRODUCT DETAIL PAGE
// ═══════════════════════════════════════════════════════════════

function ProductDetailPage({ slug, onNav, onAddToCart }: { slug: string; onNav: (p: Page) => void; onAddToCart: (item: CartItem) => void }) {
  const product = PRODUCTS.find(p => p.slug === slug) ?? PRODUCTS[0]
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const related = PRODUCTS.filter(p => p.id !== product.id && p.category === product.category).slice(0, 3)

  const accordionItems = [
    { id: 'materials', label: 'Materials & Craftsmanship', body: `Every piece is assembled by hand in our Jaipur atelier. ${product.material}. Surfaces are finished by hand — satin-polish only, never mirror-bright.` },
    { id: 'care', label: 'Care Instructions', body: 'Keep away from perfume, moisture, and direct sunlight when not wearing. Store in the dust pouch provided. Surface-clean with a soft, dry cloth. Bring to us for re-stringing every 18–24 months.' },
    { id: 'shipping', label: 'Shipping & Returns', body: 'Standard pieces ship within 2–4 working days. Bespoke orders require 7–10 days for hand-assembly. We ship across India via Blue Dart. Returns accepted within 14 days for standard pieces; bespoke orders are non-returnable.' },
  ]

  return (
    <div className="bg-sand min-h-screen pt-16 lg:pt-20">
      {/* Back */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 pt-8">
        <button onClick={() => onNav('collections')}
          className="flex items-center gap-2 text-[11px] tracking-[0.08em] uppercase text-bronze hover:text-ink transition-colors mb-8">
          <ArrowLeft size={13} /> Collections
        </button>
      </div>

      {/* Main grid */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 pb-20">
        {/* Gallery */}
        <div className="bg-stone aspect-[4/5] overflow-hidden">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Info rail */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-3">{product.category}</p>
          <h1 className="font-display font-light italic text-ink"
            style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', lineHeight: 1.08 }}>
            {product.name}
          </h1>
          <p className="text-saffron text-2xl mt-4">{formatINR(product.price)}</p>
          <p className="text-bronze/80 text-xs mt-1 tracking-wide">{product.material}</p>

          <p className="text-bronze text-sm leading-relaxed mt-8 border-t border-line pt-8">
            {product.story}
          </p>

          <div className="flex flex-col gap-3 mt-8">
            <button
              onClick={() => onAddToCart({ id: product.id, name: product.name, price: product.price, qty: 1, image: product.image })}
              className="w-full bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase py-4 hover:bg-ink transition-colors">
              Add to Cart
            </button>
            <button onClick={() => onNav('bespoke')}
              className="w-full border border-bronze text-bronze text-[11px] tracking-[0.12em] uppercase py-4 hover:border-ink hover:text-ink transition-colors">
              Make This Bespoke Instead →
            </button>
          </div>

          <div className="flex items-center gap-2 mt-6 text-bronze/60 text-xs">
            <Clock size={12} />
            <span>Hand-assembled in Jaipur · Ships in 2–4 days</span>
          </div>

          {/* Accordion */}
          <div className="mt-10 border-t border-line">
            {accordionItems.map(item => (
              <div key={item.id} className="border-b border-line">
                <button
                  onClick={() => setActiveSection(activeSection === item.id ? null : item.id)}
                  className="w-full flex items-center justify-between py-4 text-left"
                  aria-expanded={activeSection === item.id}
                >
                  <span className="text-sm text-ink">{item.label}</span>
                  <Plus size={14} className={`text-bronze transition-transform ${activeSection === item.id ? 'rotate-45' : ''}`} />
                </button>
                <AnimatePresence>
                  {activeSection === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="text-bronze/80 text-sm leading-relaxed pb-5">{item.body}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="border-t border-line pt-16 pb-20">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
            <h2 className="font-display font-light italic text-ink text-2xl mb-10">You may also consider</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map(p => <ProductCard key={p.id} product={p} onNav={onNav} />)}
            </div>
          </div>
        </div>
      )}
      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// BESPOKE ENTRY
// ═══════════════════════════════════════════════════════════════

function BespokeEntryPage({ onNav }: { onNav: (p: Page, data?: Record<string, string>) => void }) {
  return (
    <div className="bg-aubergine min-h-screen pt-20">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 pt-12 pb-8">
        <p className="text-cream/50 text-[10px] tracking-[0.16em] uppercase mb-5">The Bespoke Atelier</p>
        <h1 className="font-display font-light italic text-cream"
          style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)', lineHeight: 1.06, maxWidth: '18ch' }}>
          Design your own.
        </h1>
        <p className="text-cream/60 text-sm leading-relaxed mt-5 max-w-xl">
          Choose your category. Then choose every element that goes into it — stone by stone, thread by thread — and watch it assemble on screen, the way a jeweler builds it in front of you.
        </p>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 mt-8">
          {BESPOKE_CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.id}
              onClick={() => onNav('builder', { category: cat.id })}
              className="group relative overflow-hidden text-left"
              style={{ aspectRatio: '3/4' }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 + 0.1, duration: 0.5, ease: 'easeOut' }}
              whileHover={{ scale: 1.01 }}
            >
              <div className="absolute inset-0 bg-stone">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-aubergine/85 via-aubergine/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-cream/60 text-[10px] tracking-[0.12em] uppercase mb-2">Design a</p>
                <h2 className="font-display font-light italic text-cream text-3xl">{cat.name}</h2>
                <p className="text-cream/70 text-xs leading-relaxed mt-2">{cat.tagline}</p>
                <div className="flex items-center gap-2 mt-4 text-saffron text-[10px] tracking-[0.1em] uppercase group-hover:gap-3 transition-all">
                  Begin <ChevronRight size={11} />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// BESPOKE BUILDER
// ═══════════════════════════════════════════════════════════════

function BespokeBuilderPage({ category, onNav, onAddToCart }: {
  category: string
  onNav: (p: Page) => void
  onAddToCart: (item: CartItem) => void
}) {
  const [builder, setBuilder] = useState<BuilderState>({
    step: 0,
    thread: null,
    beadType: null,
    beadCount: 21,
    pendant: null,
    accents: null,
    finish: null,
    glowEl: null,
  })

  const pricing = calcPrice(builder)
  const allSteps = BUILDER_STEPS.length

  const update = useCallback(<K extends keyof BuilderState>(key: K, val: BuilderState[K], glow?: string) => {
    setBuilder(prev => ({ ...prev, [key]: val, glowEl: glow ?? null }))
    setTimeout(() => setBuilder(prev => ({ ...prev, glowEl: null })), 900)
  }, [])

  const goStep = (dir: number) => {
    setBuilder(prev => ({ ...prev, step: Math.max(0, Math.min(allSteps - 1, prev.step + dir)) }))
  }

  const canAdvance = () => {
    const { step, thread, beadType, pendant } = builder
    if (step === 0) return !!thread
    if (step === 1) return !!beadType
    if (step === 2) return true
    if (step === 3) return !!pendant
    return true
  }

  const addToCart = () => {
    const label = `${builder.beadType?.name ?? 'Custom'} ${category.charAt(0).toUpperCase() + category.slice(1)}`
    onAddToCart({ id: `bespoke-${Date.now()}`, name: label, price: pricing.total, qty: 1, isBespoke: true })
    onNav('collections')
  }

  const stepContent: Record<number, ReactElement> = {
    0: (
      <div className="space-y-3">
        {THREADS.map(t => (
          <PartRow key={t.id}
            selected={builder.thread?.id === t.id}
            onClick={() => { update('thread', t, 'thread'); goStep(0) }}
            name={t.name}
            price={formatINR(t.price)}
            story={t.story}
            swatch={<span className="w-4 h-4 rounded-full border border-line" style={{ background: t.color }} />}
          />
        ))}
      </div>
    ),
    1: (
      <div className="space-y-3">
        {BEAD_TYPES.map(b => (
          <PartRow key={b.id}
            selected={builder.beadType?.id === b.id}
            onClick={() => update('beadType', b, 'bead')}
            name={b.name}
            price={`${formatINR(b.pricePerBead)} / bead`}
            story={b.story}
            swatch={<span className="w-4 h-4 rounded-full border border-line" style={{ background: b.color }} />}
          />
        ))}
      </div>
    ),
    2: (
      <div className="grid grid-cols-2 gap-3">
        {BEAD_COUNTS.map(bc => (
          <button key={bc.count}
            onClick={() => update('beadCount', bc.count)}
            className={`text-left p-4 border transition-all ${
              builder.beadCount === bc.count
                ? 'border-ink bg-cream/50'
                : 'border-line hover:border-bronze'
            }`}>
            <p className="font-display text-ink italic text-3xl font-light">{bc.label}</p>
            <p className="text-bronze/80 text-xs mt-1 leading-snug">{bc.description}</p>
          </button>
        ))}
      </div>
    ),
    3: (
      <div className="space-y-3">
        {PENDANTS.map(p => (
          <PartRow key={p.id}
            selected={builder.pendant?.id === p.id}
            onClick={() => update('pendant', p, 'pendant')}
            name={p.name}
            price={formatINR(p.price)}
            story={p.story}
          />
        ))}
      </div>
    ),
    4: (
      <div className="space-y-3">
        <p className="text-bronze/60 text-xs mb-4">Optional. Leave unselected to omit.</p>
        {ACCENTS.map(a => (
          <PartRow key={a.id}
            selected={builder.accents?.id === a.id}
            onClick={() => update('accents', builder.accents?.id === a.id ? null : a)}
            name={a.name}
            price={formatINR(a.price)}
            story={a.story}
          />
        ))}
      </div>
    ),
    5: (
      <div className="space-y-3">
        {FINISHES.map(f => (
          <button key={f.id}
            onClick={() => update('finish', f)}
            className={`w-full text-left p-4 border transition-all flex items-center justify-between ${
              builder.finish?.id === f.id
                ? 'border-ink bg-cream/50'
                : 'border-line hover:border-bronze'
            }`}>
            <span className="text-ink text-sm">{f.name}</span>
            {builder.finish?.id === f.id && <Check size={14} className="text-saffron" />}
          </button>
        ))}
      </div>
    ),
  }

  return (
    <div className="bg-sand min-h-screen pt-16 lg:pt-20 flex flex-col">
      {/* Builder header */}
      <div className="border-b border-line bg-sand sticky top-16 lg:top-20 z-30">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16 h-12 flex items-center justify-between">
          <button onClick={() => onNav('bespoke')} className="flex items-center gap-2 text-bronze text-[10px] tracking-[0.1em] uppercase hover:text-ink transition-colors">
            <ArrowLeft size={12} /> {category.charAt(0).toUpperCase() + category.slice(1)} Builder
          </button>
          {/* Step indicators */}
          <div className="hidden sm:flex items-center gap-1.5">
            {BUILDER_STEPS.map((label, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <button
                  onClick={() => setBuilder(prev => ({ ...prev, step: i }))}
                  className={`text-[9px] tracking-[0.1em] uppercase transition-colors ${
                    i === builder.step ? 'text-ink font-medium' : i < builder.step ? 'text-saffron' : 'text-line'
                  }`}>
                  {label}
                </button>
                {i < BUILDER_STEPS.length - 1 && <ChevronRight size={9} className="text-line" />}
              </div>
            ))}
          </div>
          <p className="text-bronze/60 text-xs sm:hidden">Step {builder.step + 1} of {allSteps}</p>
        </div>
      </div>

      {/* Main builder */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-0 lg:gap-12 py-8 lg:py-12">

          {/* Assembly stage */}
          <div className="relative flex items-start justify-center">
            <div className="sticky top-32 w-full max-w-md mx-auto">
              <div className="aspect-square bg-stone/30 border border-line/60 flex items-center justify-center p-4">
                <AssemblyStage state={builder} />
              </div>
              {/* Price ticker - visible on mobile below canvas */}
              <div className="lg:hidden mt-4 bg-cream border border-line px-5 py-4">
                <MobilePriceSummary pricing={pricing} builder={builder} />
              </div>
            </div>
          </div>

          {/* Selector + Price rail */}
          <div className="mt-8 lg:mt-0">
            {/* Step heading */}
            <div className="mb-6">
              <p className="text-[10px] tracking-[0.14em] uppercase text-bronze mb-1">
                Step {builder.step + 1} of {allSteps}
              </p>
              <h2 className="font-display font-light italic text-ink text-2xl">
                {['Choose your thread', 'Choose your bead', 'Choose the count', 'Choose a centerpiece', 'Add accents', 'Choose the finish'][builder.step]}
              </h2>
            </div>

            {/* Step content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={builder.step}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {stepContent[builder.step]}
              </motion.div>
            </AnimatePresence>

            {/* Step navigation */}
            <div className="flex gap-3 mt-8">
              {builder.step > 0 && (
                <button onClick={() => goStep(-1)}
                  className="border border-line text-bronze text-[11px] tracking-[0.1em] uppercase px-6 py-3 hover:border-bronze transition-colors">
                  Back
                </button>
              )}
              {builder.step < allSteps - 1 ? (
                <button
                  onClick={() => canAdvance() && goStep(1)}
                  disabled={!canAdvance()}
                  className={`flex-1 text-[11px] tracking-[0.12em] uppercase py-3 transition-colors ${
                    canAdvance()
                      ? 'bg-aubergine text-cream hover:bg-ink'
                      : 'bg-line text-bronze/50 cursor-not-allowed'
                  }`}>
                  Continue
                </button>
              ) : (
                <button
                  onClick={addToCart}
                  disabled={!builder.thread || !builder.beadType || !builder.pendant}
                  className="flex-1 bg-saffron text-cream text-[11px] tracking-[0.12em] uppercase py-3 hover:bg-terracotta transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Add to Cart — {formatINR(pricing.total)}
                </button>
              )}
            </div>

            {/* Desktop price summary rail */}
            <div className="hidden lg:block mt-10 border-t border-line pt-6">
              <DesktopPriceSummary pricing={pricing} builder={builder} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Part row component
function PartRow({ selected, onClick, name, price, story, swatch }: {
  selected: boolean; onClick: () => void; name: string; price: string; story: string; swatch?: ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div
      className={`border transition-all ${selected ? 'border-ink bg-cream/40' : 'border-line hover:border-bronze'}`}>
      <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={onClick}>
        {swatch}
        <div className="flex-1 min-w-0">
          <p className="text-ink text-sm font-medium">{name}</p>
          <p className="text-saffron text-xs mt-0.5">{price}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {selected && <Check size={12} className="text-saffron" />}
          <button
            onClick={e => { e.stopPropagation(); setExpanded(v => !v) }}
            className="text-bronze/50 hover:text-bronze transition-colors text-[10px] tracking-[0.08em] uppercase"
            aria-label="Read story">
            Story
          </button>
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line"
          >
            <p className="text-bronze/80 text-xs leading-relaxed px-4 py-3">{story}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DesktopPriceSummary({ pricing, builder }: { pricing: ReturnType<typeof calcPrice>; builder: BuilderState }) {
  return (
    <div>
      <p className="text-[10px] tracking-[0.12em] uppercase text-bronze mb-4">Price Summary</p>
      <div className="space-y-2 text-xs">
        {builder.thread && <PriceLine label={builder.thread.name} val={builder.thread.price} />}
        {builder.beadType && <PriceLine label={`${builder.beadType.name} (×${builder.beadCount})`} val={builder.beadType.pricePerBead * builder.beadCount} />}
        {builder.pendant && <PriceLine label={builder.pendant.name} val={builder.pendant.price} />}
        {builder.accents && <PriceLine label={builder.accents.name} val={builder.accents.price} />}
        {pricing.parts > 0 && (
          <>
            <div className="border-t border-line pt-2 mt-2">
              <PriceLine label="Craftsmanship (15%)" val={pricing.craft} muted />
            </div>
            <div className="border-t border-line pt-2 flex justify-between">
              <span className="text-ink font-medium">Total</span>
              <span className="text-saffron font-medium" style={{ animation: 'price-tick 0.3s ease-out' }}>
                {formatINR(pricing.total)}
              </span>
            </div>
          </>
        )}
        {pricing.parts === 0 && <p className="text-bronze/50 italic text-xs">Your design will be priced as you build.</p>}
      </div>
    </div>
  )
}

function MobilePriceSummary({ pricing, builder: _b }: { pricing: ReturnType<typeof calcPrice>; builder: BuilderState }) {
  void _b
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[9px] tracking-[0.1em] uppercase text-bronze">Running total</p>
        <p className="text-ink font-medium text-lg mt-0.5">{pricing.total > 0 ? formatINR(pricing.total) : '—'}</p>
      </div>
      <div className="flex items-center gap-1.5 text-bronze/60 text-xs">
        <Package size={12} />
        <span>7–10 day craft</span>
      </div>
    </div>
  )
}

function PriceLine({ label, val, muted = false }: { label: string; val: number; muted?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className={muted ? 'text-bronze/70' : 'text-bronze'}>{label}</span>
      <span className={muted ? 'text-bronze/70' : 'text-ink'}>{formatINR(val)}</span>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// ABOUT PAGE
// ═══════════════════════════════════════════════════════════════

function AboutPage({ onNav }: { onNav: (p: Page) => void }) {
  return (
    <div className="bg-sand min-h-screen pt-20 lg:pt-28">
      {/* Hero */}
      <div className="relative overflow-hidden" style={{ height: '60vh', minHeight: 380 }}>
        <img
          src="https://images.unsplash.com/photo-1753093329977-d950f394b215?w=1600&h=900&fit=crop&auto=format"
          alt="Apriliha Singh — founder portrait"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-aubergine/50" />
        <div className="relative z-10 h-full flex items-end">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-16 pb-14">
            <p className="text-cream/60 text-[10px] tracking-[0.16em] uppercase mb-3">About the Atelier</p>
            <h1 className="font-display font-light italic text-cream"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.6rem)', lineHeight: 1.08, maxWidth: '18ch' }}>
              An art gallery in Jaipur, designed with restraint.
            </h1>
          </div>
        </div>
      </div>

      {/* Story */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-6">The Beginning</p>
          <div className="space-y-5 text-bronze text-sm leading-relaxed">
            <p>Apriliha Singh was founded in 2019 with a single belief: that the jewelry you wear every day should carry intention — your intention — and nothing else.</p>
            <p>The atelier began as a small workshop in the old city quarter of Jaipur, where the tradition of stone-cutting and thread-work is older than any design movement. We inherited that tradition, then questioned every part of it.</p>
            <p>The result is what we make now: pieces that don't perform luxury. They wear it quietly, the way an old book wears its age — honestly, without announcement.</p>
          </div>
        </div>
        <div>
          <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-6">How We Work</p>
          <div className="space-y-5 text-bronze text-sm leading-relaxed">
            <p>Every standard piece in our archive is hand-assembled. Every bespoke piece is built part by part, according to your choices, by a single artisan who works it through from first bead to final clasp.</p>
            <p>We source our stones from suppliers we have visited personally — in Nepal for rudraksh, in Rajasthan for quartz and obsidian, in Karnataka for sandalwood. Provenance is not a marketing word here; it is the record of a relationship.</p>
            <p>We make no promises about scale. We are a small atelier. We intend to remain one.</p>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="border-t border-line bg-stone/30 py-16">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { heading: 'Provenance', body: 'We know where every stone comes from. We will tell you if you ask.' },
              { heading: 'Restraint', body: 'We add nothing that isn\'t earning its place. Not in the design, not in the making.' },
              { heading: 'Intention', body: 'You bring the intention. We provide the form for it to live in.' },
            ].map(v => (
              <div key={v.heading} className="border-t-2 border-saffron pt-5">
                <h3 className="font-display font-light italic text-ink text-xl mb-3">{v.heading}</h3>
                <p className="text-bronze text-sm leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// JOURNAL PAGE
// ═══════════════════════════════════════════════════════════════

function JournalPage({ onNav }: { onNav: (p: Page) => void }) {
  const entries = [
    { slug: 'how-a-mala-is-made', category: 'Craft', title: 'How a Mala is Made', excerpt: 'The making of a traditional mala involves an intimacy of process that most jewelry doesn\'t demand. This is a record of ours.', image: 'https://images.unsplash.com/photo-1622993361118-b6365d859ab6?w=800&h=600&fit=crop&auto=format', readTime: '6 min' },
    { slug: 'rudraksh-source', category: 'Provenance', title: 'Following the Rudraksh to Nepal', excerpt: 'Last November, we travelled to the foothills of the Himalayas where our rudraksh seeds are harvested. What we found changed how we think about material.', image: 'https://images.unsplash.com/photo-1760835249990-ff68773c7c4c?w=800&h=600&fit=crop&auto=format', readTime: '9 min' },
    { slug: 'stone-sourcing-rajasthan', category: 'Provenance', title: 'Stone Sourcing in Rajasthan', excerpt: 'The quartz mines of Rajasthan are ancient. The conversations we have there are not about gemology. They are about time.', image: 'https://images.unsplash.com/photo-1521133573892-e44906baee46?w=800&h=600&fit=crop&auto=format', readTime: '7 min' },
    { slug: 'what-is-labradorescence', category: 'Materials', title: 'On Labradorescence', excerpt: 'The flash of blue-green fire in a labradorite stone is called labradorescence. It is not in the stone. It is in the angle of looking.', image: 'https://images.unsplash.com/photo-1546608135-e5de34abc308?w=800&h=600&fit=crop&auto=format', readTime: '4 min' },
  ]

  return (
    <div className="bg-sand min-h-screen pt-20 lg:pt-28">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        <div className="py-12 lg:py-16 border-b border-line">
          <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-3">Stories from the Atelier</p>
          <h1 className="font-display font-light italic text-ink" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.6rem)', lineHeight: 1.08 }}>
            The Journal
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 py-14">
          {entries.map((e, i) => (
            <article key={e.slug} className={i === 0 ? 'lg:col-span-2' : ''}>
              <div className={`group cursor-pointer ${i === 0 ? 'grid grid-cols-1 lg:grid-cols-2 gap-8 items-center' : ''}`}>
                <div className={`bg-stone overflow-hidden ${i === 0 ? 'aspect-[16/9] lg:aspect-auto lg:h-80' : 'aspect-[4/3]'} mb-5 ${i === 0 ? 'lg:mb-0' : ''}`}>
                  <img src={e.image} alt={e.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700" />
                </div>
                <div>
                  <p className="text-[9px] tracking-[0.14em] uppercase text-saffron mb-3">{e.category} · {e.readTime} read</p>
                  <h2 className={`font-display font-light italic text-ink ${i === 0 ? 'text-3xl lg:text-4xl' : 'text-2xl'}`} style={{ lineHeight: 1.1 }}>
                    {e.title}
                  </h2>
                  <p className="text-bronze text-sm leading-relaxed mt-3">{e.excerpt}</p>
                  <span className="inline-flex items-center gap-2 mt-5 text-[10px] tracking-[0.1em] uppercase text-bronze group-hover:text-ink transition-colors">
                    Read <ChevronRight size={10} />
                  </span>
                </div>
              </div>
              {i < entries.length - 1 && i > 0 && <div className="border-b border-line mt-10" />}
            </article>
          ))}
        </div>
      </div>
      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// FAQ PAGE
// ═══════════════════════════════════════════════════════════════

const FAQ_ITEMS = [
  { q: 'What does "bespoke" mean in practice at Apriliha Singh?', a: 'Bespoke means you choose every element — the thread or chain, the bead type and count, the centerpiece, any accent details, and the finish. Your choices are sent to a single artisan in our Jaipur workshop who assembles the piece entirely by hand, in the order you specified. The result is a piece that has never existed before and will never be replicated.' },
  { q: 'How long does a bespoke piece take to make?', a: 'Most bespoke malas and necklaces take 7–10 working days from the time your order is confirmed. Bracelets and rings typically take 5–7 days. We send you an email when your piece enters the hands of your artisan, and another when it leaves the workshop.' },
  { q: 'What are rudraksh beads and where do yours come from?', a: 'Rudraksh are the dried seeds of the Elaeocarpus ganitrus tree, grown across the Himalayan foothills of Nepal and certain parts of India. The word means "eye of Shiva" in Sanskrit. Each seed is naturally faceted — the number of faces (mukhi) varies and affects the seed\'s rarity. Our rudraksh come from a single family-run supplier in Kathmandu with whom we\'ve worked since 2019.' },
  { q: 'What is gold vermeil?', a: 'Gold vermeil is a thick layer of gold (at minimum 2.5 microns, 18k or higher) plated over sterling silver — never over base metal. Our vermeil is recycled gold over recycled sterling, verified through our supplier\'s audit trail. It is meaningfully more durable than standard gold plating but more accessible than solid gold.' },
  { q: 'Can I return or exchange a bespoke piece?', a: 'Bespoke pieces are made specifically to your specifications and cannot be returned. However, if there is a craftsmanship defect — a broken clasp, a poorly strung bead, a misaligned element — we will repair or replace it at no charge. Standard archive pieces can be returned within 14 days of delivery, unworn, in original packaging.' },
  { q: 'How should I care for my mala or necklace?', a: 'Keep your piece away from water, perfume, and prolonged direct sunlight when not wearing it. Store in the drawstring dust pouch that comes with every order. For cleaning, use a soft, dry cloth — never ultrasonic cleaners or chemical solutions. We recommend re-stringing your mala every 18–24 months if worn daily; contact us and we\'ll arrange it.' },
  { q: 'Do you ship internationally?', a: 'Currently we ship across India via Blue Dart. International shipping is in development. If you are outside India and interested in a piece, please write to us at atelier@aprilihasingh.com — we handle international orders individually and can provide a custom shipping quote.' },
  { q: 'What is your approach to ethical sourcing?', a: 'We source directly from suppliers we have visited in person. Our rudraksh come from a single Nepal-based family operation. Our stones are sourced from cutters in Rajasthan with whom we have direct relationships. Our sandalwood is from certified Karnataka sources. We do not use middlemen for our primary materials, and we share provenance documentation for any piece on request.' },
  { q: 'Can I save a design and come back to it later?', a: 'Yes. Your bespoke design is auto-saved as you build, linked to your session. If you have an account, it\'s saved to your profile under "Saved Designs" and you can return to it at any time. If you check out as a guest, your design is preserved for 72 hours via your browser session.' },
  { q: 'Is the price I see in the builder the final price?', a: 'Yes. The price shown in the builder — including the 15% craftsmanship and assembly fee — is the price you pay. It is recomputed server-side at checkout using the same logic, so there are no surprises at payment. We never add hidden fees after you\'ve committed to a design.' },
]

function FaqPage({ onNav }: { onNav: (p: Page) => void }) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div className="bg-sand min-h-screen pt-20 lg:pt-28">
      <div className="max-w-[860px] mx-auto px-6 lg:px-0 py-12 lg:py-20">
        <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-4">Common Questions</p>
        <h1 className="font-display font-light italic text-ink"
          style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', lineHeight: 1.08 }}>
          Everything you need to know.
        </h1>
        <p className="text-bronze text-sm leading-relaxed mt-5 max-w-[55ch]">
          If your question isn't here, write to us at <span className="text-saffron">atelier@aprilihasingh.com</span> — we read every message.
        </p>

        <div className="mt-14 divide-y divide-line">
          {FAQ_ITEMS.map((item, i) => (
            <div key={i}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-start justify-between gap-6 py-6 text-left"
                aria-expanded={open === i}
              >
                <span className="text-ink text-base leading-snug font-medium pr-4">{item.q}</span>
                <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.2 }}
                  className="shrink-0 mt-0.5">
                  <Plus size={16} className="text-bronze" />
                </motion.span>
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <p className="text-bronze text-sm leading-relaxed pb-6 max-w-[65ch]">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <div className="mt-16 border-t border-line pt-10 text-center">
          <p className="text-bronze text-sm mb-6">Still wondering about something specific?</p>
          <button onClick={() => onNav('bespoke')}
            className="bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase px-10 py-4 hover:bg-ink transition-colors">
            Begin Your Bespoke Design
          </button>
        </div>
      </div>
      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// AUTH — LOGIN / REGISTER
// ═══════════════════════════════════════════════════════════════

interface AuthUser { name: string; email: string }

function LoginPage({ onNav, onLogin }: { onNav: (p: Page) => void; onLogin: (u: AuthUser) => void }) {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [magicSent, setMagicSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'password' | 'magic'>('password')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    if (mode === 'magic') { setMagicSent(true); setLoading(false); return }
    onLogin({ name: name || email.split('@')[0], email })
    onNav('account')
  }

  const inputCls = 'w-full border border-line bg-transparent text-ink text-sm px-4 py-3 placeholder:text-bronze/50 focus:outline-none focus:border-bronze transition-colors'

  return (
    <div className="bg-sand min-h-screen pt-20 flex items-center justify-center px-6">
      <div className="w-full max-w-[440px] py-16">
        <div className="text-center mb-10">
          <Logo size={64} />
          <h1 className="font-display font-light italic text-ink text-3xl mt-6">
            {tab === 'login' ? 'Welcome back.' : 'Create an account.'}
          </h1>
          <p className="text-bronze text-xs mt-2">
            {tab === 'login' ? 'Sign in to track orders and saved designs.' : 'Join to save designs and track your pieces.'}
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex border border-line mb-8">
          {(['login', 'register'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setMagicSent(false) }}
              className={`flex-1 py-3 text-[11px] tracking-[0.1em] uppercase transition-colors ${
                tab === t ? 'bg-aubergine text-cream' : 'text-bronze hover:text-ink'
              }`}>
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {magicSent ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="text-center py-8 border border-line">
            <CheckCircle2 size={28} className="mx-auto text-success mb-4" />
            <p className="text-ink text-sm font-medium">Check your inbox.</p>
            <p className="text-bronze text-xs mt-2">We sent a sign-in link to <strong>{email}</strong>.<br />It expires in 15 minutes.</p>
            <button onClick={() => setMagicSent(false)} className="text-bronze/60 text-xs mt-6 hover:text-bronze transition-colors">
              Use a different method
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="text-[10px] tracking-[0.1em] uppercase text-bronze block mb-1.5">Full Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="Your name" className={inputCls} required />
              </div>
            )}
            <div>
              <label className="text-[10px] tracking-[0.1em] uppercase text-bronze block mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" className={inputCls} required />
            </div>
            {mode === 'password' && (
              <div>
                <label className="text-[10px] tracking-[0.1em] uppercase text-bronze block mb-1.5">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" className={inputCls} required={mode === 'password'} />
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase py-4 hover:bg-ink transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? 'One moment…' : mode === 'magic' ? 'Send Magic Link' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>

            <button type="button" onClick={() => setMode(m => m === 'password' ? 'magic' : 'password')}
              className="w-full text-bronze/70 text-xs text-center hover:text-bronze transition-colors py-1">
              {mode === 'password' ? 'Sign in with magic link instead →' : 'Use password instead →'}
            </button>
          </form>
        )}

        {/* OAuth divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-line" />
          <span className="text-bronze/50 text-[10px] uppercase tracking-widest">or</span>
          <div className="flex-1 h-px bg-line" />
        </div>

        <button
          onClick={() => { onLogin({ name: 'Google User', email: 'user@gmail.com' }); onNav('account') }}
          className="w-full border border-line text-ink text-sm py-3.5 flex items-center justify-center gap-3 hover:border-bronze transition-colors">
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Continue with Google
        </button>

        <p className="text-center text-bronze/60 text-xs mt-8">
          {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}
          {' '}
          <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
            className="text-saffron hover:text-terracotta transition-colors">
            {tab === 'login' ? 'Register' : 'Sign In'}
          </button>
        </p>

        <button onClick={() => onNav('checkout')}
          className="w-full text-center text-bronze/50 text-xs mt-4 hover:text-bronze transition-colors">
          Continue as guest →
        </button>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// ACCOUNT PAGE
// ═══════════════════════════════════════════════════════════════

const MOCK_ORDERS = [
  { id: 'AS-2024-0047', date: '12 June 2025', status: 'Delivered', statusStep: 3, total: 8400, name: 'Himalayan Rudraksh Mala', image: 'https://images.unsplash.com/photo-1622993361118-b6365d859ab6?w=120&h=150&fit=crop&auto=format' },
  { id: 'AS-2024-0031', date: '28 April 2025', status: 'In Transit', statusStep: 2, total: 12600, name: 'Rose Quartz Gradation Necklace', image: 'https://images.unsplash.com/photo-1695050049047-54e27a908898?w=120&h=150&fit=crop&auto=format' },
  { id: 'AS-2024-0019', date: '5 March 2025', status: 'In Production', statusStep: 1, total: 6434, name: 'Bespoke Mala — Rudraksh, Crimson Silk', image: '' },
]

const STATUS_STEPS = ['In Production', 'In Transit', 'Out for Delivery', 'Delivered']

function AccountPage({ onNav, user, onLogout }: { onNav: (p: Page) => void; user: AuthUser; onLogout: () => void }) {
  const [tab, setTab] = useState<'orders' | 'designs' | 'profile'>('orders')

  return (
    <div className="bg-sand min-h-screen pt-20 lg:pt-28">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 pb-20">
        {/* Header */}
        <div className="py-10 lg:py-14 border-b border-line flex items-end justify-between">
          <div>
            <p className="text-bronze text-[10px] tracking-[0.14em] uppercase mb-2">Your Account</p>
            <h1 className="font-display font-light italic text-ink"
              style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', lineHeight: 1.1 }}>
              {user.name}
            </h1>
            <p className="text-bronze/70 text-sm mt-1">{user.email}</p>
          </div>
          <button onClick={onLogout}
            className="flex items-center gap-2 text-bronze/60 text-xs hover:text-bronze transition-colors pb-1">
            <LogOut size={13} /> Sign Out
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-8 border-b border-line py-0">
          {([
            { id: 'orders', label: 'Orders' },
            { id: 'designs', label: 'Saved Designs' },
            { id: 'profile', label: 'Profile' },
          ] as const).map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`py-5 text-sm border-b-2 transition-all -mb-px ${
                tab === t.id ? 'border-ink text-ink' : 'border-transparent text-bronze hover:text-ink'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Orders */}
        {tab === 'orders' && (
          <div className="py-10 space-y-8">
            {MOCK_ORDERS.map(order => (
              <div key={order.id} className="border border-line p-6">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <p className="text-[10px] tracking-[0.1em] uppercase text-bronze">Order {order.id}</p>
                    <p className="text-ink text-sm font-medium mt-1">{order.name}</p>
                    <p className="text-bronze/70 text-xs mt-0.5">{order.date} · {formatINR(order.total)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {order.status === 'Delivered'
                      ? <CheckCircle2 size={14} className="text-success" />
                      : <div className="w-2 h-2 rounded-full bg-saffron animate-pulse" />
                    }
                    <span className={`text-[11px] tracking-[0.06em] ${order.status === 'Delivered' ? 'text-success' : 'text-saffron'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Status stepper */}
                <div className="flex items-center gap-0 mt-4">
                  {STATUS_STEPS.map((s, i) => {
                    const done = i < order.statusStep
                    const active = i === order.statusStep - 1
                    return (
                      <div key={s} className="flex items-center flex-1">
                        <div className={`w-3 h-3 rounded-full shrink-0 border ${
                          done || active ? 'bg-saffron border-saffron' : 'bg-transparent border-line'
                        }`} />
                        {i < STATUS_STEPS.length - 1 && (
                          <div className={`flex-1 h-px ${done ? 'bg-saffron' : 'bg-line'}`} />
                        )}
                      </div>
                    )
                  })}
                </div>
                <div className="flex justify-between mt-2">
                  {STATUS_STEPS.map((s, i) => (
                    <p key={s} className={`text-[9px] tracking-[0.06em] ${
                      i < order.statusStep ? 'text-saffron' : 'text-line'
                    }`}>{s}</p>
                  ))}
                </div>

                {order.image && (
                  <div className="mt-4 flex gap-4 items-center">
                    <div className="w-12 h-14 bg-stone overflow-hidden shrink-0">
                      <img src={order.image} alt={order.name} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-bronze/70 text-xs leading-relaxed">
                      Hand-assembled in Jaipur. {order.status === 'Delivered' ? 'Delivered to your address.' : 'We\'ll email you when this step changes.'}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Saved designs */}
        {tab === 'designs' && (
          <div className="py-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* One saved design + empty states */}
              <div className="border border-line p-5">
                <div className="bg-stone aspect-square mb-4 flex items-center justify-center">
                  <svg viewBox="0 0 200 200" className="w-3/4 h-3/4 opacity-60">
                    <circle cx="100" cy="100" r="70" fill="none" stroke="#7A2020" strokeWidth="1.5" />
                    {Array.from({ length: 21 }, (_, i) => {
                      const a = (i / 21) * 2 * Math.PI - Math.PI / 2
                      return <circle key={i} cx={100 + 70 * Math.cos(a)} cy={100 + 70 * Math.sin(a)} r="6" fill="#5C3D2E" />
                    })}
                    <polygon points="100,178 108,192 100,206 92,192" fill="#5C3D2E" />
                  </svg>
                </div>
                <p className="text-[9px] tracking-[0.1em] uppercase text-bronze mb-1">Saved Design</p>
                <p className="text-ink text-sm font-medium">Rudraksh Mala · Crimson Silk</p>
                <p className="text-bronze/70 text-xs mt-0.5">21 beads · AS Monogram · est. {formatINR(5687)}</p>
                <button onClick={() => onNav('builder')}
                  className="mt-4 w-full border border-line text-bronze text-[10px] tracking-[0.1em] uppercase py-2.5 hover:border-bronze transition-colors">
                  Continue Building
                </button>
              </div>

              <button onClick={() => onNav('bespoke')}
                className="border border-dashed border-line aspect-auto min-h-[280px] flex flex-col items-center justify-center gap-3 hover:border-bronze transition-colors group p-5">
                <div className="w-10 h-10 rounded-full border border-line group-hover:border-bronze flex items-center justify-center transition-colors">
                  <Plus size={16} className="text-bronze" />
                </div>
                <p className="text-bronze text-sm">Start a new design</p>
              </button>
            </div>
          </div>
        )}

        {/* Profile */}
        {tab === 'profile' && (
          <div className="py-10 max-w-lg">
            <div className="space-y-5">
              {[
                { label: 'Full Name', value: user.name, type: 'text' },
                { label: 'Email', value: user.email, type: 'email' },
                { label: 'Phone', value: '+91 98765 43210', type: 'tel' },
              ].map(f => (
                <div key={f.label}>
                  <label className="text-[10px] tracking-[0.1em] uppercase text-bronze block mb-1.5">{f.label}</label>
                  <input type={f.type} defaultValue={f.value}
                    className="w-full border border-line bg-transparent text-ink text-sm px-4 py-3 focus:outline-none focus:border-bronze transition-colors" />
                </div>
              ))}
              <button className="bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase px-8 py-3.5 hover:bg-ink transition-colors">
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer onNav={onNav} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// CHECKOUT PAGE
// ═══════════════════════════════════════════════════════════════

interface CheckoutForm {
  firstName: string; lastName: string; email: string; phone: string
  address: string; city: string; state: string; pincode: string
  giftNote: string; saveAccount: boolean
}

function CheckoutPage({
  items, onNav, onComplete
}: {
  items: CartItem[]
  onNav: (p: Page) => void
  onComplete: (orderId: string, items: CartItem[]) => void
}) {
  const [form, setForm] = useState<CheckoutForm>({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', state: '', pincode: '',
    giftNote: '', saveAccount: false,
  })
  const [step, setStep] = useState<'address' | 'payment'>('address')
  const [processing, setProcessing] = useState(false)
  const [giftOpen, setGiftOpen] = useState(false)
  const [errors, setErrors] = useState<Partial<CheckoutForm>>({})

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const shipping = subtotal > 5000 ? 0 : 299
  const total = subtotal + shipping

  const field = (k: keyof CheckoutForm) => ({
    value: form[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [k]: e.target.value })),
    className: `w-full border text-ink text-sm px-4 py-3 bg-transparent placeholder:text-bronze/40 focus:outline-none transition-colors ${
      errors[k] ? 'border-danger focus:border-danger' : 'border-line focus:border-bronze'
    }`,
  })

  const validate = () => {
    const e: Partial<CheckoutForm> = {}
    if (!form.firstName) e.firstName = 'Required'
    if (!form.email || !form.email.includes('@')) e.email = 'Valid email required'
    if (!form.address) e.address = 'Required'
    if (!form.city) e.city = 'Required'
    if (!form.pincode || form.pincode.length < 6) e.pincode = 'Valid pincode required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleContinue = () => {
    if (validate()) setStep('payment')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePay = async () => {
    setProcessing(true)
    await new Promise(r => setTimeout(r, 1800))
    const orderId = `AS-${Date.now().toString().slice(-6)}`
    onComplete(orderId, items)
  }

  const inputLabel = (label: string) => (
    <label className="text-[10px] tracking-[0.1em] uppercase text-bronze block mb-1.5">{label}</label>
  )

  if (items.length === 0) {
    return (
      <div className="bg-sand min-h-screen pt-32 flex flex-col items-center gap-6">
        <ShoppingBag size={36} strokeWidth={1} className="text-line" />
        <p className="text-bronze">Your cart is empty.</p>
        <button onClick={() => onNav('collections')}
          className="text-[11px] tracking-[0.1em] uppercase text-saffron flex items-center gap-2">
          Explore the Collection <ChevronRight size={12} />
        </button>
      </div>
    )
  }

  return (
    <div className="bg-sand min-h-screen pt-16 lg:pt-20">
      {/* Progress bar */}
      <div className="border-b border-line bg-sand sticky top-16 lg:top-20 z-30">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-16 h-12 flex items-center gap-6">
          {(['address', 'payment'] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-5 h-5 rounded-full border text-[9px] flex items-center justify-center transition-all ${
                step === s ? 'border-ink bg-ink text-cream' :
                (s === 'address' && step === 'payment') ? 'border-success bg-success text-cream' :
                'border-line text-line'
              }`}>
                {s === 'address' && step === 'payment' ? <Check size={10} /> : i + 1}
              </div>
              <span className={`text-[11px] tracking-[0.08em] uppercase ${step === s ? 'text-ink' : 'text-bronze/60'}`}>
                {s === 'address' ? 'Shipping' : 'Payment'}
              </span>
              {i === 0 && <ChevronRight size={11} className="text-line ml-1" />}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 py-10 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 lg:gap-16">
        {/* Left: form */}
        <div>
          <AnimatePresence mode="wait">
            {step === 'address' && (
              <motion.div key="address" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="font-display font-light italic text-ink text-2xl mb-8">Shipping details</h2>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    {inputLabel('First Name')}
                    <input type="text" placeholder="Priya" {...field('firstName')} />
                    {errors.firstName && <p className="text-danger text-xs mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    {inputLabel('Last Name')}
                    <input type="text" placeholder="Sharma" {...field('lastName')} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    {inputLabel('Email')}
                    <input type="email" placeholder="you@example.com" {...field('email')} />
                    {errors.email && <p className="text-danger text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    {inputLabel('Phone')}
                    <input type="tel" placeholder="+91 98765 43210" {...field('phone')} />
                  </div>
                </div>

                <div className="mb-4">
                  {inputLabel('Address')}
                  <input type="text" placeholder="Flat / House no., Street" {...field('address')} />
                  {errors.address && <p className="text-danger text-xs mt-1">{errors.address}</p>}
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="col-span-1">
                    {inputLabel('Pincode')}
                    <input type="text" placeholder="302001" maxLength={6} {...field('pincode')} />
                    {errors.pincode && <p className="text-danger text-xs mt-1">{errors.pincode}</p>}
                  </div>
                  <div>
                    {inputLabel('City')}
                    <input type="text" placeholder="Jaipur" {...field('city')} />
                    {errors.city && <p className="text-danger text-xs mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    {inputLabel('State')}
                    <input type="text" placeholder="Rajasthan" {...field('state')} />
                  </div>
                </div>

                {/* Gift note */}
                <div className="border border-line mb-8">
                  <button onClick={() => setGiftOpen(v => !v)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left">
                    <Gift size={14} className="text-bronze" />
                    <span className="text-sm text-ink">Add a gift note</span>
                    <ChevronDown size={13} className={`text-bronze ml-auto transition-transform ${giftOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {giftOpen && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                        className="overflow-hidden border-t border-line">
                        <textarea
                          value={form.giftNote}
                          onChange={e => setForm(p => ({ ...p, giftNote: e.target.value }))}
                          placeholder="Write your message here — it will be hand-written on a card and included with your order."
                          rows={4}
                          className="w-full px-4 py-3 text-sm text-ink bg-transparent placeholder:text-bronze/40 focus:outline-none resize-none"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Save account checkbox */}
                <label className="flex items-start gap-3 cursor-pointer mb-8">
                  <div
                    onClick={() => setForm(p => ({ ...p, saveAccount: !p.saveAccount }))}
                    className={`mt-0.5 w-4 h-4 border shrink-0 flex items-center justify-center transition-all ${
                      form.saveAccount ? 'bg-aubergine border-aubergine' : 'border-line'
                    }`}>
                    {form.saveAccount && <Check size={10} className="text-cream" />}
                  </div>
                  <div>
                    <p className="text-sm text-ink">Save details for next time</p>
                    <p className="text-bronze/60 text-xs mt-0.5">We'll create a free account with this email so you can track this order and save future designs.</p>
                  </div>
                </label>

                <button onClick={handleContinue}
                  className="w-full bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase py-4 hover:bg-ink transition-colors">
                  Continue to Payment
                </button>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div key="payment" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="font-display font-light italic text-ink text-2xl">Payment</h2>
                  <button onClick={() => setStep('address')}
                    className="flex items-center gap-1 text-bronze text-[11px] uppercase tracking-[0.08em] hover:text-ink transition-colors">
                    <ArrowLeft size={12} /> Edit Address
                  </button>
                </div>

                {/* Shipping confirmation */}
                <div className="border border-line p-4 mb-6 flex gap-3">
                  <MapPin size={14} className="text-bronze shrink-0 mt-0.5" />
                  <div>
                    <p className="text-ink text-sm">{form.firstName} {form.lastName}</p>
                    <p className="text-bronze/80 text-xs mt-0.5">{form.address || '12 Rambagh Palace Rd'}, {form.city || 'Jaipur'} — {form.pincode || '302005'}</p>
                    <p className="text-bronze/80 text-xs">{form.email}</p>
                  </div>
                </div>

                {/* Razorpay notice */}
                <div className="bg-stone/40 border border-line p-5 mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-[#072654] rounded flex items-center justify-center shrink-0">
                      <span className="text-white text-[8px] font-bold tracking-tight">RZP</span>
                    </div>
                    <div>
                      <p className="text-ink text-sm font-medium">Pay securely with Razorpay</p>
                      <p className="text-bronze/70 text-xs">UPI · Cards · Net Banking · Wallets</p>
                    </div>
                  </div>
                  <p className="text-bronze/60 text-xs leading-relaxed">
                    Your payment is processed by Razorpay with 256-bit encryption. We never store card details.
                  </p>
                </div>

                <div className="border border-line p-5 mb-6">
                  <p className="text-[10px] tracking-[0.1em] uppercase text-bronze mb-4">Order Total</p>
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between"><span className="text-bronze">Subtotal</span><span className="text-ink">{formatINR(subtotal)}</span></div>
                    <div className="flex justify-between"><span className="text-bronze">Shipping</span><span className="text-ink">{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span></div>
                    {shipping === 0 && <p className="text-bronze/50 text-xs">Complimentary on orders above ₹5,000</p>}
                  </div>
                  <div className="border-t border-line pt-3 flex justify-between">
                    <span className="text-ink font-medium">Total</span>
                    <span className="text-saffron font-medium text-lg">{formatINR(total)}</span>
                  </div>
                </div>

                <button onClick={handlePay} disabled={processing}
                  className="w-full bg-saffron text-cream text-[11px] tracking-[0.12em] uppercase py-4 hover:bg-terracotta transition-colors flex items-center justify-center gap-3 disabled:opacity-70">
                  {processing ? (
                    <><Loader2 size={14} className="animate-spin" /> Processing payment…</>
                  ) : (
                    `Pay ${formatINR(total)}`
                  )}
                </button>

                <p className="text-bronze/50 text-xs text-center mt-4">
                  By placing this order you agree to our terms of service.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: order summary */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="border border-line p-6">
            <p className="text-[10px] tracking-[0.1em] uppercase text-bronze mb-5">Your Order</p>
            <div className="space-y-4 mb-5 divide-y divide-line">
              {items.map(item => (
                <div key={item.id} className="flex gap-4 pt-4 first:pt-0">
                  <div className="w-12 h-14 bg-stone shrink-0 flex items-center justify-center">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      : <Sparkles size={14} className="text-bronze/40" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-ink text-sm font-medium leading-snug">{item.name}</p>
                    {item.isBespoke && <p className="text-bronze/60 text-xs">Bespoke · Hand-assembled</p>}
                    <p className="text-saffron text-xs mt-1">{formatINR(item.price)} × {item.qty}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-bronze"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between text-bronze"><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatINR(shipping)}</span></div>
              <div className="flex justify-between font-medium text-ink border-t border-line pt-3 mt-3">
                <span>Total</span><span className="text-saffron">{formatINR(total)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 text-bronze/60 text-xs border-t border-line pt-4">
              <Clock size={11} />
              <span>Bespoke pieces: 7–10 days. Ready-made: 2–4 days.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// ORDER CONFIRMATION PAGE
// ═══════════════════════════════════════════════════════════════

function OrderConfirmationPage({ orderId, items, onNav }: {
  orderId: string
  items: CartItem[]
  onNav: (p: Page) => void
}) {
  const [accountPromptDismissed, setAccountPromptDismissed] = useState(false)
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  const hasBespoke = items.some(i => i.isBespoke)

  return (
    <div className="bg-sand min-h-screen pt-16 lg:pt-20">
      <div className="max-w-[780px] mx-auto px-6 lg:px-0 py-16 lg:py-24 text-center">

        {/* Animated check */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
          className="w-16 h-16 rounded-full border-2 border-success flex items-center justify-center mx-auto mb-8">
          <Check size={24} className="text-success" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="text-bronze text-[10px] tracking-[0.16em] uppercase mb-4">Order Confirmed</p>
          <h1 className="font-display font-light italic text-ink"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)', lineHeight: 1.08 }}>
            Thank you. Your piece is on its way to being made.
          </h1>
          <p className="text-bronze text-sm leading-relaxed mt-5">
            Order <strong className="text-ink">{orderId}</strong> · {formatINR(total + (total > 5000 ? 0 : 299))}
          </p>
        </motion.div>

        {/* Items */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.4 }}
          className="mt-12 text-left border border-line divide-y divide-line">
          {items.map(item => (
            <div key={item.id} className="flex gap-4 p-5">
              <div className="w-14 h-16 bg-stone shrink-0 flex items-center justify-center">
                {item.image
                  ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  : <Sparkles size={14} className="text-bronze/40" />
                }
              </div>
              <div className="flex-1">
                <p className="text-ink text-sm font-medium">{item.name}</p>
                {item.isBespoke && <p className="text-bronze/60 text-xs mt-0.5">Bespoke · Hand-assembled in Jaipur</p>}
                <p className="text-saffron text-sm mt-2">{formatINR(item.price)}</p>
              </div>
              <p className="text-bronze text-xs pt-1">×{item.qty}</p>
            </div>
          ))}
        </motion.div>

        {/* Timeline */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}
          className="mt-8 border border-line p-6 text-left">
          <p className="text-[10px] tracking-[0.1em] uppercase text-bronze mb-5">What happens next</p>
          <div className="space-y-4">
            {[
              { icon: <Mail size={14} />, title: 'Confirmation email sent', body: 'You\'ll receive a full receipt and order details at your email address.' },
              { icon: <Package size={14} />, title: hasBespoke ? 'Artisan assigned (today)' : 'Picked and packed (1–2 days)', body: hasBespoke ? 'Your piece has been assigned to a single artisan in our Jaipur workshop who will build it by hand.' : 'Your ready-made piece will be verified, packed, and dispatched.' },
              { icon: <Clock size={14} />, title: hasBespoke ? 'Hand-assembled in 7–10 days' : 'Dispatched in 2–4 days', body: 'We\'ll email you when your piece leaves the atelier and again when it\'s out for delivery.' },
            ].map((s, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-8 h-8 border border-line flex items-center justify-center shrink-0 text-bronze mt-0.5">{s.icon}</div>
                <div>
                  <p className="text-ink text-sm font-medium">{s.title}</p>
                  <p className="text-bronze/70 text-xs leading-relaxed mt-0.5">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Soft account creation prompt */}
        {!accountPromptDismissed && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.35 }}
            className="mt-6 border border-saffron/30 bg-saffron/5 p-5 text-left relative">
            <button onClick={() => setAccountPromptDismissed(true)}
              className="absolute top-3 right-3 text-bronze/40 hover:text-bronze transition-colors" aria-label="Dismiss">
              <X size={14} />
            </button>
            <p className="text-ink text-sm font-medium">Track this order, anytime.</p>
            <p className="text-bronze/80 text-xs leading-relaxed mt-1 mb-3">
              Create a free account with one click — we'll pre-fill your email. You can see your order status, save future designs, and access your craft timeline.
            </p>
            <button onClick={() => onNav('login')}
              className="text-[11px] tracking-[0.1em] uppercase text-saffron hover:text-terracotta transition-colors flex items-center gap-2">
              Create account <ChevronRight size={11} />
            </button>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65, duration: 0.35 }}
          className="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
          <button onClick={() => onNav('account')}
            className="border border-line text-bronze text-[11px] tracking-[0.1em] uppercase px-8 py-3.5 hover:border-bronze hover:text-ink transition-colors">
            View Order
          </button>
          <button onClick={() => onNav('collections')}
            className="bg-aubergine text-cream text-[11px] tracking-[0.12em] uppercase px-8 py-3.5 hover:bg-ink transition-colors">
            Continue Exploring
          </button>
        </motion.div>

        <p className="text-bronze/50 text-xs mt-8 italic">
          "We'll email you when your piece begins its journey."
        </p>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [pageData, setPageData] = useState<Record<string, string>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [confirmedOrderId, setConfirmedOrderId] = useState<string>('')
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([])

  const navigate = useCallback((p: Page, data?: Record<string, string>) => {
    setPage(p)
    setPageData(data ?? {})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const addToCart = useCallback((item: CartItem) => {
    setCartItems(prev => {
      const ex = prev.find(i => i.id === item.id)
      return ex ? prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) : [...prev, item]
    })
    setCartOpen(true)
  }, [])

  const qtyChange = useCallback((id: string, delta: number) => {
    setCartItems(prev =>
      prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i)
        .filter(i => i.qty > 0)
    )
  }, [])

  const handleOrderComplete = useCallback((orderId: string, items: CartItem[]) => {
    setConfirmedOrderId(orderId)
    setConfirmedItems(items)
    setCartItems([])
    setCartOpen(false)
    navigate('order-confirmation')
  }, [navigate])

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0)
  const pageVariants = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }

  // Pages that hide the standard Nav
  const hideNav = page === 'order-confirmation'

  return (
    <>
      {!hideNav && (
        <Nav
          onNav={navigate}
          cartCount={cartCount}
          onCartOpen={() => setCartOpen(true)}
          currentPage={page}
          authUser={authUser}
          onAccountClick={() => navigate(authUser ? 'account' : 'login')}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.main key={page} variants={pageVariants} initial="initial" animate="animate" exit="exit"
          transition={{ duration: 0.22, ease: 'easeOut' }}>
          {page === 'home' && <HomePage onNav={navigate} />}
          {page === 'collections' && <CollectionsPage onNav={navigate} />}
          {page === 'product' && <ProductDetailPage slug={pageData.slug ?? ''} onNav={navigate} onAddToCart={addToCart} />}
          {page === 'bespoke' && <BespokeEntryPage onNav={navigate} />}
          {page === 'builder' && <BespokeBuilderPage category={pageData.category ?? 'mala'} onNav={navigate} onAddToCart={addToCart} />}
          {page === 'about' && <AboutPage onNav={navigate} />}
          {page === 'journal' && <JournalPage onNav={navigate} />}
          {page === 'faq' && <FaqPage onNav={navigate} />}
          {page === 'login' && <LoginPage onNav={navigate} onLogin={u => setAuthUser(u)} />}
          {page === 'register' && <LoginPage onNav={navigate} onLogin={u => setAuthUser(u)} />}
          {page === 'account' && authUser && (
            <AccountPage onNav={navigate} user={authUser} onLogout={() => { setAuthUser(null); navigate('home') }} />
          )}
          {page === 'account' && !authUser && <LoginPage onNav={navigate} onLogin={u => setAuthUser(u)} />}
          {page === 'checkout' && (
            <CheckoutPage items={cartItems} onNav={navigate} onComplete={handleOrderComplete} />
          )}
          {page === 'order-confirmation' && (
            <OrderConfirmationPage orderId={confirmedOrderId} items={confirmedItems} onNav={navigate} />
          )}
        </motion.main>
      </AnimatePresence>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onQtyChange={qtyChange}
        onCheckout={() => { setCartOpen(false); navigate('checkout') }}
      />
    </>
  )
}
