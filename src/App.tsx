import { useEffect, useMemo, useState } from "react"
import { PRODUCTS, catsOf, type Product } from "./menu"

const money = (n: number) => `$${n}`
type Cart = Record<string, number>
type OrderLine = [Product, number, string]
type View = "shop" | "checkout" | "done"
type CustomerOrder = {
  n: string
  name: string
  mode: string
  pay: string
  address: string
  notes: string
  latitude: number | null
  longitude: number | null
  lines: OrderLine[]
  total: number
}

const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(/\D/g, "")

function whatsappUrl(order: CustomerOrder) {
  const products = order.lines.map(([p, q, preferences]) => `• ${q} x ${p.name} — ${money(p.price * q)}${preferences ? `\n  Preferencias: ${preferences}` : ""}`).join("\n")
  const location = order.latitude !== null && order.longitude !== null
    ? `\nUbicación: https://www.google.com/maps?q=${order.latitude},${order.longitude}`
    : ""
  const message = [
    `Hola, ÉTER Café. Quiero realizar el pedido ${order.n}.`,
    `Nombre: ${order.name}`,
    `Modalidad: ${order.mode}`,
    order.address ? `Dirección/referencia: ${order.address}` : "",
    location,
    `Pago: ${order.pay}`,
    order.notes ? `Notas: ${order.notes}` : "",
    "",
    "Pedido:",
    products,
    `TOTAL: ${money(order.total)}`,
  ].filter(Boolean).join("\n")
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : ""
}

/* ---------- Logo (original image; multiply blends its cream paper into the page) ---------- */
function Logo({ className = "" }: { className?: string }) {
  return <img src="/img/logo.png" alt="ÉTER Café" className={className} />
}

/* Botanical symbol cropped from the original logo */
function Symbol({ size = 120 }: { size?: number }) {
  return (
    <div className="overflow-hidden" style={{ width: size, height: size * 0.5 }} aria-hidden>
      <img src="/img/logo.png" alt="" style={{ width: size * 1.6, maxWidth: "none", marginLeft: -size * 0.3, marginTop: -size * 0.05 }} />
    </div>
  )
}

function Stepper({ qty, onChange, name, big = false }: { qty: number; onChange: (n: number) => void; name: string; big?: boolean }) {
  const b = `${big ? "h-12 w-12 text-2xl" : "h-11 w-11 text-xl"} grid place-items-center rounded-full text-eter hover:bg-sand active:scale-95 transition`
  return (
    <div className="inline-flex items-center rounded-full border border-eter/30 bg-ivory" role="group" aria-label={`Cantidad de ${name}`}>
      <button type="button" className={b} aria-label={`Quitar uno de ${name}`} onClick={() => onChange(qty - 1)}>−</button>
      <span className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" className={b} aria-label={`Agregar uno de ${name}`} onClick={() => onChange(qty + 1)}>+</button>
    </div>
  )
}

function ProductCard({ p, qty, set, open }: { p: Product; qty: number; set: (n: number) => void; open: () => void }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-sand/60 ring-1 ring-beige/70 sm:flex-col">
      <button type="button" onClick={open} className="group relative block aspect-[5/4] overflow-hidden text-left" aria-label={`Ver detalle de ${p.name}`}>
        <img src={p.img} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </button>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-semibold leading-tight text-eter-deep">{p.name}</h3>
          <span className="rounded-full bg-eter px-3 py-1 text-base font-bold text-ivory">{money(p.price)}</span>
        </div>
        <p className="flex-1 text-[15px] leading-relaxed text-graphite/80">{p.desc}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <button type="button" onClick={open} className="min-h-11 text-sm font-semibold text-eter underline underline-offset-4">Ver detalle</button>
          {qty === 0 ? (
            <button type="button" onClick={open} className="min-h-12 rounded-full bg-eter px-7 font-semibold text-ivory transition hover:bg-eter-deep active:scale-95">Personalizar y agregar</button>
          ) : (
            <Stepper qty={qty} onChange={set} name={p.name} />
          )}
        </div>
      </div>
    </article>
  )
}

function Modal({ children, onClose, label, side = false }: { children: React.ReactNode; onClose: () => void; label: string; side?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", k)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev }
  }, [onClose])
  return (
    <div className={`fixed inset-0 z-50 flex ${side ? "items-end justify-end" : "items-end justify-center sm:items-center"}`} role="dialog" aria-modal="true" aria-label={label}>
      <div className="anim-fade absolute inset-0 bg-graphite/45" onClick={onClose} />
      {children}
    </div>
  )
}

export default function App() {
  const [view, setView] = useState<View>("shop")
  const [cart, setCart] = useState<Cart>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [detail, setDetail] = useState<Product | null>(null)
  const [cartPreferences, setCartPreferences] = useState<Record<string, string>>({})
  const [cat, setCat] = useState<string>("Todas")
  const [order, setOrder] = useState<CustomerOrder | null>(null)

  const lines = useMemo(() => PRODUCTS.filter((p) => cart[p.id]).map((p) => [p, cart[p.id], cartPreferences[p.id] ?? ""] as OrderLine), [cart, cartPreferences])
  const count = lines.reduce((a, [, q]) => a + q, 0)
  const total = lines.reduce((a, [p, q]) => a + p.price * q, 0)
  const setQty = (id: string, n: number) =>
    setCart((c) => { const x = { ...c }; if (n <= 0) delete x[id]; else x[id] = Math.min(n, 20); return x })

  const go = (id: string) => {
    setCartOpen(false)
    if (view !== "shop") { setView("shop"); setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50); return }
    if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" })
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  const visible = PRODUCTS.filter((p) => cat === "Todas" || p.cat === cat)
  const groups = catsOf().filter((c) => visible.some((p) => p.cat === c))

  const nav = [
    { l: "Inicio", id: "top" },
    { l: "Menú", id: "menu" },
    { l: "Esencia", id: "esencia" },
    { l: "Contacto", id: "contacto" },
  ]

  const CartButton = (
    <button type="button" onClick={() => setCartOpen(true)} className="relative flex min-h-11 items-center gap-2 rounded-full bg-eter px-4 font-semibold text-ivory transition hover:bg-eter-deep" aria-label={`Abrir mi pedido, ${count} productos`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
      <span className="hidden sm:inline">Mi pedido</span>
      <span className="grid min-w-6 place-items-center rounded-full bg-ivory px-1.5 text-sm font-bold text-eter tabular-nums">{count}</span>
    </button>
  )

  /* ---------------- Checkout & confirmation ---------------- */
  if (view === "checkout" || view === "done") {
    return (
      <div className="min-h-screen bg-ivory">
        <header className="sticky top-0 z-30 border-b border-beige/70 bg-ivory/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
            <button type="button" onClick={() => setView("shop")} aria-label="Ir al inicio"><Logo className="h-14 w-auto" /></button>
            {view === "checkout" && <button type="button" onClick={() => setView("shop")} className="min-h-11 px-2 font-semibold text-eter underline underline-offset-4">Seguir viendo el menú</button>}
          </div>
        </header>
        {view === "checkout" ? (
          <Checkout lines={lines} total={total} onConfirm={async (o) => {
            // Open a blank tab synchronously from the user's click so the browser does not block WhatsApp after the API request.
            const whatsappTab = WHATSAPP_NUMBER ? window.open("about:blank", "_blank") : null
            const apiUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "")
            let folio = `ETER-${Date.now().toString().slice(-6)}`
            try {
              if (apiUrl) {
                const response = await fetch(`${apiUrl}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...o, lines, total }) })
                if (!response.ok) throw new Error("No pudimos registrar tu pedido. Intenta nuevamente.")
                const saved = await response.json()
                folio = saved.folio
              }
            } catch (error) {
              whatsappTab?.close()
              throw error
            }
            const newOrder: CustomerOrder = { ...o, lines, total, n: folio }
            setOrder(newOrder)
            setCart({})
            setView("done")
            window.scrollTo(0, 0)
            const url = whatsappUrl(newOrder)
            if (url && whatsappTab) whatsappTab.location.href = url
          }} onBack={() => setView("shop")} />
        ) : order && (
          <Done order={order} onWhatsApp={() => { const url = whatsappUrl(order); if (url) window.open(url, "_blank", "noopener,noreferrer") }} onNew={() => { setOrder(null); setView("shop") }} />
        )}
      </div>
    )
  }

  /* ---------------- Shop ---------------- */
  return (
    <div className="min-h-screen bg-ivory pb-24 md:pb-0">
      <a href="#menu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-eter focus:p-3 focus:text-ivory">Ir al menú</a>
      <header className="sticky top-0 z-30 border-b border-beige/70 bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <button type="button" onClick={() => go("top")} aria-label="ÉTER Café, ir al inicio"><Logo className="h-14 w-auto md:h-16" /></button>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
            {nav.map((n) => (
              <button key={n.id} type="button" onClick={() => go(n.id)} className="min-h-11 font-medium text-graphite/80 transition hover:text-eter">{n.l}</button>
            ))}
          </nav>
          {CartButton}
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-10 pt-6 sm:px-6 md:grid-cols-2 md:items-center md:gap-12 md:pb-16 md:pt-10">
          <div className="relative order-1 md:order-2">
            <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-[3rem] bg-sage/50 md:block" aria-hidden />
            <img src="/img/hero.jpg" alt="Matcha latte y capuchino sobre lino marfil" className="relative aspect-[4/3] w-full rounded-[2rem] object-cover md:aspect-square md:rounded-[3rem]" />
            <div className="absolute bottom-3 left-3 rounded-full bg-ivory/95 px-4 py-2 text-sm font-semibold text-eter shadow-sm">Matcha · Café · Malteadas</div>
          </div>
          <div className="order-2 md:order-1">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-champagne">Pide presencialmente o desde casa</p>
            <h1 className="text-5xl font-semibold leading-[1.02] text-eter-deep sm:text-6xl lg:text-7xl">Tu pausa favorita tiene nombre: ÉTER</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-graphite/80">Café, matcha y bebidas preparadas para acompañar tus días.</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => go("menu")} className="min-h-14 rounded-full bg-eter px-9 text-lg font-semibold text-ivory transition hover:bg-eter-deep active:scale-95">Descubrir el menú</button>
              <span className="text-sm text-graphite/70">Pides en menos de un minuto.</span>
            </div>
          </div>
        </section>

        {/* MENU */}
        <section id="menu" className="scroll-mt-20 bg-sand/40 py-10 md:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-4xl font-semibold text-eter-deep md:text-5xl">Nuestro menú</h2>
            <p className="mt-1 text-graphite/70">Elige una bebida y agrégala a tu pedido.</p>

            <div className="sticky top-[73px] z-20 -mx-4 mt-5 bg-sand/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 md:top-[81px]">
              <div className="mb-3 flex items-center gap-2 text-sm text-graphite/70">
                <span className="rounded-full bg-ivory px-4 py-2 font-medium text-eter">Personaliza cada bebida</span>
                <span>Elige si la prefieres caliente o fría al ver el detalle.</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Categorías">
                {["Todas", ...catsOf()].map((c) => (
                  <button key={c} role="tab" aria-selected={cat === c} type="button" onClick={() => setCat(c)} className={`min-h-11 shrink-0 rounded-full border px-5 text-[15px] font-medium transition ${cat === c ? "border-matcha bg-sage text-eter-deep" : "border-eter/25 bg-ivory text-graphite hover:border-eter"}`}>{c}</button>
                ))}
              </div>
            </div>

            {groups.map((g) => (
              <div key={g} className="mt-8">
                <h3 className="mb-4 flex items-center gap-3 text-3xl font-semibold text-eter">
                  {g}<span className="h-px flex-1 bg-eter/20" aria-hidden />
                </h3>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.filter((p) => p.cat === g).map((p) => (
                    <ProductCard key={p.id} p={p} qty={cart[p.id] ?? 0} set={(n) => setQty(p.id, n)} open={() => setDetail(p)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ESENCIA */}
        <section id="esencia" className="scroll-mt-20 relative overflow-hidden px-6 py-20 md:py-28">
          <svg className="pointer-events-none absolute -left-16 top-10 h-72 w-72 text-sage/60 md:-left-8 md:h-96 md:w-96" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
            <circle cx="100" cy="100" r="80" />
            <path d="M10 120c40-40 80 10 120-20s50-10 60-5" strokeLinecap="round" />
          </svg>
          <svg className="pointer-events-none absolute -right-10 bottom-6 h-64 w-64 text-matcha/40 md:h-80 md:w-80" viewBox="0 0 120 160" fill="currentColor" aria-hidden>
            <path d="M60 150V60" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M60 70C30 65 22 35 30 15c28 5 38 28 30 55Z" opacity=".7" />
            <path d="M60 90c28-2 46-22 44-44-26 2-44 18-44 44Z" opacity=".5" />
            <path d="M60 120C36 118 24 100 26 82c22 2 36 16 34 38Z" opacity=".4" />
          </svg>
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="mx-auto flex justify-center"><Symbol size={120} /></div>
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.3em] text-champagne">Nuestra esencia</p>
            <h2 className="mx-auto mt-6 max-w-2xl text-5xl font-medium italic leading-[1.05] text-eter-deep md:text-7xl">Hay cosas que no se ven, pero se sienten.</h2>
            <div className="mx-auto mt-8 flex items-center justify-center gap-3 text-sage" aria-hidden>
              <span className="h-px w-16 bg-current" /><span className="h-2 w-2 rounded-full bg-matcha" /><span className="h-px w-16 bg-current" />
            </div>
            <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-graphite/85 md:text-xl">ÉTER toma su nombre del quinto elemento: una esencia sutil, invisible, que en la filosofía clásica se asociaba con aquello que conecta y da presencia a todo lo que nos rodea.</p>
            <p className="mt-6 font-serif text-3xl font-semibold text-eter md:text-4xl">De esa idea nace nuestra identidad.</p>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-graphite/85">Creemos que la vida está hecha de momentos que merecen disfrutarse: los proyectos que comienzan, las ideas que toman forma, las conversaciones que nos acercan y las pausas que nos permiten continuar.</p>
            <p className="mt-6 text-lg font-semibold text-eter">ÉTER quiere ser parte de ellos.</p>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-graphite/85">Más que una bebida, queremos acompañar esos pequeños instantes que hacen especial lo cotidiano.</p>
            <div className="mx-auto mt-12 max-w-2xl rounded-[2rem] border border-sage bg-sand/50 px-6 py-10 md:px-12">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-eter">ÉTER</p>
              <p className="mt-3 font-serif text-3xl font-semibold italic leading-tight text-eter-deep md:text-4xl">Una esencia que se siente, un momento que permanece.</p>
            </div>
          </div>
        </section>

        {/* CONTACTO */}
        <section id="contacto" className="scroll-mt-20 bg-eter py-12 text-ivory">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-4xl font-semibold">Contacto</h2>
              <p className="mt-2 max-w-md text-ivory/85">¿Dudas con tu pedido? Escríbenos o síguenos para conocer las novedades de ÉTER Café.</p>
              <a href="https://www.instagram.com/eter.cafe?evlk=MXZmeGJtbDQydHhhZg==" target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-ivory underline decoration-champagne underline-offset-4 hover:text-champagne">
                <span aria-hidden>◎</span> Instagram · @eter.cafe
              </a>
            </div>
            <button type="button" onClick={() => go("menu")} className="min-h-12 self-start rounded-full bg-ivory px-7 font-semibold text-eter md:self-auto">Volver al menú</button>
          </div>
          <p className="mx-auto mt-8 max-w-6xl px-4 text-sm text-ivory/60 sm:px-6">© ÉTER Café</p>
        </section>
      </main>

      {/* Floating order bar (mobile + desktop) */}
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-[76px] z-30 px-4 md:bottom-6 md:left-auto md:right-6 md:w-96 md:px-0">
          <button type="button" onClick={() => setCartOpen(true)} className="anim-sheet flex min-h-14 w-full items-center justify-between rounded-full bg-eter-deep px-6 text-ivory shadow-lg">
            <span className="font-semibold">Ver mi pedido ({count})</span>
            <span className="text-lg font-bold tabular-nums">{money(total)}</span>
          </button>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-beige bg-ivory md:hidden" aria-label="Navegación móvil">
        {[
          { l: "Inicio", f: () => go("top"), d: "M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z" },
          { l: "Menú", f: () => go("menu"), d: "M5 4h14M5 9h14M5 14h14M5 19h9" },
          { l: "Mi pedido", f: () => setCartOpen(true), d: "M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8ZM9 8V6.5a3 3 0 0 1 6 0V8" },
          { l: "Contacto", f: () => go("contacto"), d: "M4 6h16v12H4zM4 7l8 6 8-6" },
        ].map((n) => (
          <button key={n.l} type="button" onClick={n.f} className="relative flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] font-medium text-eter">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={n.d} /></svg>
            {n.l}
            {n.l === "Mi pedido" && count > 0 && <span className="absolute right-[22%] top-2 grid min-w-5 place-items-center rounded-full bg-matcha px-1 text-xs font-bold text-white">{count}</span>}
          </button>
        ))}
      </nav>

      {detail && <Detail p={detail} onClose={() => setDetail(null)} onAdd={(n, preferences) => {
        setQty(detail.id, (cart[detail.id] ?? 0) + n)
        setCartPreferences((current) => ({ ...current, [detail.id]: preferences }))
        setDetail(null)
      }} />}

      {cartOpen && (
        <Modal onClose={() => setCartOpen(false)} label="Mi pedido" side>
          <aside className="anim-side relative flex max-h-[92vh] w-full flex-col rounded-t-[2rem] bg-ivory sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-[2rem]">
            <div className="flex items-center justify-between border-b border-beige px-6 py-4">
              <h2 className="text-3xl font-semibold text-eter-deep">Mi pedido</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="min-h-11 rounded-full px-4 font-semibold text-eter hover:bg-sand">Cerrar</button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              {lines.length === 0 ? (
                <div className="py-14 text-center">
                  <Symbol size={110} />
                  <p className="mt-2 font-serif text-2xl text-eter-deep">Tu pedido está vacío</p>
                  <p className="mt-1 text-graphite/70">Elige algo rico del menú.</p>
                  <button type="button" onClick={() => go("menu")} className="mt-5 min-h-12 rounded-full bg-eter px-7 font-semibold text-ivory">Ver el menú</button>
                </div>
              ) : (
                <ul className="divide-y divide-beige">
                  {lines.map(([p, q, preferences]) => (
                    <li key={p.id} className="flex gap-4 py-4">
                      <img src={p.img} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="flex justify-between gap-2">
                          <p className="font-serif text-xl font-semibold leading-tight text-eter-deep">{p.name}</p>
                          <p className="font-bold tabular-nums">{money(p.price * q)}</p>
                        </div>
                        <p className="text-sm text-graphite/70">{money(p.price)} c/u</p>
                        {preferences && <p className="text-xs leading-relaxed text-eter/80">{preferences}</p>}
                        <div className="flex items-center justify-between">
                          <Stepper qty={q} onChange={(n) => setQty(p.id, n)} name={p.name} />
                          <button type="button" onClick={() => setQty(p.id, 0)} className="min-h-11 px-2 text-sm font-semibold text-graphite/70 underline underline-offset-4 hover:text-eter">Eliminar</button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {lines.length > 0 && (
              <div className="border-t border-beige bg-sand/50 px-6 py-5">
                <div className="flex justify-between text-graphite/80"><span>Subtotal ({count} {count === 1 ? "producto" : "productos"})</span><span className="tabular-nums">{money(total)}</span></div>
                <div className="mt-1 flex items-baseline justify-between"><span className="text-lg font-semibold">Total a pagar</span><span className="font-serif text-4xl font-bold text-eter-deep tabular-nums">{money(total)}</span></div>
                <button type="button" onClick={() => { setCartOpen(false); setView("checkout"); window.scrollTo(0, 0) }} className="mt-4 min-h-14 w-full rounded-full bg-eter text-lg font-semibold text-ivory transition hover:bg-eter-deep active:scale-[.98]">Continuar con mi pedido</button>
              </div>
            )}
          </aside>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- Detail ---------------- */
function Detail({ p, onClose, onAdd }: { p: Product; onClose: () => void; onAdd: (n: number, preferences: string) => void }) {
  const [q, setQ] = useState(1)
  const [temperature, setTemperature] = useState<"Caliente" | "Fría">(p.temp === "Calientes" ? "Caliente" : "Fría")
  const [sweetness, setSweetness] = useState("Regular")
  const [intensity, setIntensity] = useState("Regular")
  const [notes, setNotes] = useState("")
  const hasCoffee = ["Cafés", "Capuchinos", "Lattes"].includes(p.cat)
  const hasMatcha = p.cat === "Matcha"
  const preferences = [
    `Temperatura: ${temperature.toLowerCase()}`,
    `Dulzor: ${sweetness.toLowerCase()}`,
    hasCoffee || hasMatcha ? `${hasCoffee ? "Intensidad" : "Concentración"}: ${intensity.toLowerCase()}` : "",
    notes.trim() ? `Preferencia: ${notes.trim()}` : "",
  ].filter(Boolean).join(" · ")
  const fieldset = "rounded-2xl border border-beige bg-sand/40 p-4"
  const choice = (selected: boolean) => `min-h-10 rounded-full border px-4 text-sm font-medium transition ${selected ? "border-eter bg-eter text-ivory" : "border-eter/20 bg-ivory text-graphite hover:border-eter"}`
  return (
    <Modal onClose={onClose} label={p.name}>
      <div className="anim-sheet relative flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-ivory sm:max-w-3xl sm:rounded-[2rem] md:flex-row">
        <img src={p.img} alt={p.name} className="aspect-[4/3] w-full object-cover md:aspect-auto md:w-1/2" />
        <button type="button" onClick={onClose} className="absolute right-3 top-3 min-h-11 rounded-full bg-ivory/95 px-4 text-sm font-semibold text-eter">Cerrar</button>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-champagne">{p.cat} · Personaliza a tu gusto</p>
          <h2 className="text-4xl font-semibold leading-tight text-eter-deep">{p.name}</h2>
          <p className="text-3xl font-bold text-eter">{money(p.price)}</p>
          <p className="leading-relaxed text-graphite/85">{p.desc}</p>
          <fieldset className={fieldset}>
            <legend className="px-1 font-semibold text-eter-deep">¿Cómo la prefieres?</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["Caliente", "Fría"] as const).map((v) => <button key={v} type="button" onClick={() => setTemperature(v)} className={choice(temperature === v)}>{v === "Caliente" ? "☕ Caliente" : "❄ Fría"}</button>)}
            </div>
          </fieldset>
          <fieldset className={fieldset}>
            <legend className="px-1 font-semibold text-eter-deep">Nivel de dulzor</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {["Sin azúcar", "Poco dulce", "Regular", "Más dulce"].map((v) => <button key={v} type="button" onClick={() => setSweetness(v)} className={choice(sweetness === v)}>{v}</button>)}
            </div>
          </fieldset>
          {(hasCoffee || hasMatcha) && <fieldset className={fieldset}>
            <legend className="px-1 font-semibold text-eter-deep">{hasCoffee ? "Intensidad del café" : "Concentración del matcha"}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {["Suave", "Regular", "Más cargado"].map((v) => <button key={v} type="button" onClick={() => setIntensity(v)} className={choice(intensity === v)}>{v}</button>)}
            </div>
          </fieldset>}
          <div className={fieldset}>
            <label htmlFor="drink-notes" className="font-semibold text-eter-deep">Otra preferencia <span className="font-normal text-graphite/60">(opcional)</span></label>
            <textarea id="drink-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ej. poca espuma, leche más cremosa..." className="mt-2 w-full resize-y rounded-xl border border-eter/20 bg-ivory p-3 text-sm outline-none focus:border-eter" />
          </div>
          <div className="mt-auto flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Cantidad</span>
              <Stepper qty={q} onChange={(n) => setQ(Math.max(1, n))} name={p.name} big />
            </div>
            <button type="button" onClick={() => onAdd(q, preferences)} className="flex min-h-14 items-center justify-between rounded-full bg-eter px-7 text-lg font-semibold text-ivory transition hover:bg-eter-deep active:scale-[.98]">
              <span>Agregar al pedido</span><span className="tabular-nums">{money(p.price * q)}</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

/* ---------------- Checkout ---------------- */
type Lines = OrderLine[]
function Checkout({ lines, total, onConfirm, onBack }: { lines: Lines; total: number; onConfirm: (o: { name: string; mode: string; pay: string; address: string; notes: string; latitude: number | null; longitude: number | null }) => void | Promise<void>; onBack: () => void }) {
  const [name, setName] = useState("")
  const [mode, setMode] = useState<"Recoger" | "Entrega a domicilio">("Recoger")
  const [addr, setAddr] = useState("")
  const [pay, setPay] = useState<"Efectivo" | "Transferencia">("Efectivo")
  const [notes, setNotes] = useState("")
  const [loc, setLoc] = useState<"idle" | "loading" | "ok" | "approximate" | "denied">("idle")
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [addressStatus, setAddressStatus] = useState<"idle" | "loading" | "ok" | "not-found" | "low-accuracy">("idle")
  const [errs, setErrs] = useState<{ name?: string; addr?: string }>({})
  const delivery = mode === "Entrega a domicilio"

  // Convierte las coordenadas GPS en una dirección legible (calle, colonia, ciudad).
  const reverseGeocode = async (latitude: number, longitude: number) => {
    setAddressStatus("loading")
    try {
      const url = new URL("https://nominatim.openstreetmap.org/reverse")
      url.searchParams.set("format", "jsonv2")
      url.searchParams.set("lat", String(latitude))
      url.searchParams.set("lon", String(longitude))
      url.searchParams.set("zoom", "18")
      url.searchParams.set("addressdetails", "1")
      url.searchParams.set("accept-language", "es")
      const response = await fetch(url.toString(), {
        headers: { "Accept": "application/json" },
      })
      if (!response.ok) throw new Error("No fue posible consultar la dirección")
      const data = await response.json()
      const parts = data.address ?? {}
      const street = [parts.road, parts.house_number].filter(Boolean).join(" ")
      const neighborhood = parts.neighbourhood || parts.suburb || parts.quarter || parts.residential
      const city = parts.city || parts.town || parts.village || parts.municipality
      const region = parts.state
      const postal = parts.postcode
      const readable = [street, neighborhood, city, region, postal].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(", ")
      const resolved = readable || data.display_name || ""
      if (!resolved) throw new Error("No se encontró una dirección legible")
      setAddr(resolved)
      setAddressStatus("ok")
      setErrs((current) => ({ ...current, addr: undefined }))
    } catch {
      // Las coordenadas siguen disponibles; el cliente puede escribir calle y número manualmente.
      setAddressStatus("not-found")
    }
  }

  const share = () => {
    if (!navigator.geolocation) {
      setLoc("denied")
      setAddressStatus("idle")
      return
    }

    setLoc("loading")
    setCoordinates(null)
    setAccuracy(null)
    setAddressStatus("idle")

    // En computadora, el navegador puede estimar la ubicación por IP o Wi-Fi.
    // maximumAge: 0 evita reutilizar una ubicación anterior almacenada.
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude
        const longitude = position.coords.longitude
        const accuracyMeters = position.coords.accuracy

        setCoordinates({ latitude, longitude })
        setAccuracy(accuracyMeters)

        // No convertimos a dirección una coordenada que el navegador reconoce
        // como demasiado imprecisa: podría sugerir una calle o colonia equivocada.
        if (accuracyMeters > 100) {
          setLoc("approximate")
          setAddressStatus("low-accuracy")
          return
        }

        setLoc("ok")
        void reverseGeocode(latitude, longitude)
      },
      (error) => {
        setCoordinates(null)
        setAccuracy(null)
        setLoc("denied")
        setAddressStatus("idle")
        if (error.code === error.PERMISSION_DENIED) {
          setErrs((current) => ({ ...current, addr: "Permite el acceso a la ubicación en tu navegador o escribe tu dirección manualmente." }))
        } else if (error.code === error.TIMEOUT) {
          setErrs((current) => ({ ...current, addr: "La ubicación tardó demasiado. Intenta de nuevo o escribe tu dirección manualmente." }))
        }
      },
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 },
    )
  }
  const [submitting, setSubmitting] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const er: typeof errs = {}
    if (!name.trim()) er.name = "Escribe tu nombre para identificar tu pedido."
    if (delivery && !addr.trim() && loc !== "ok") er.addr = "Escribe tu dirección o una referencia. La ubicación de esta computadora no fue suficientemente precisa."
    setErrs(er)
    if (Object.keys(er).length) return
    setSubmitting(true)
    try { await onConfirm({ name: name.trim(), mode, pay, address: addr.trim(), notes: notes.trim(), latitude: coordinates?.latitude ?? null, longitude: coordinates?.longitude ?? null }) }
    catch (error) { setErrs({ name: error instanceof Error ? error.message : "No fue posible registrar el pedido. Intenta nuevamente." }) }
    finally { setSubmitting(false) }
  }

  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <p className="font-serif text-3xl text-eter-deep">Tu pedido está vacío</p>
        <button type="button" onClick={onBack} className="mt-6 min-h-12 rounded-full bg-eter px-8 font-semibold text-ivory">Ir al menú</button>
      </div>
    )

  const field = "mt-2 w-full rounded-2xl border border-eter/30 bg-white/70 px-4 py-3 text-base outline-none focus:border-eter"
  const Option = ({ on, label, sub, set }: { on: boolean; label: string; sub?: string; set: () => void }) => (
    <button type="button" role="radio" aria-checked={on} onClick={set} className={`min-h-14 rounded-2xl border-2 px-4 py-3 text-left transition ${on ? "border-eter bg-sage/40" : "border-beige bg-ivory hover:border-eter/40"}`}>
      <span className="flex items-center gap-3">
        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-eter" : "border-eter/40"}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-eter" />}</span>
        <span className="font-semibold">{label}</span>
      </span>
      {sub && <span className="ml-8 block text-sm text-graphite/70">{sub}</span>}
    </button>
  )

  return (
    <form onSubmit={submit} noValidate className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-semibold text-eter-deep md:text-5xl">Finalizar pedido</h1>
          <p className="mt-1 text-graphite/70">Solo necesitamos unos datos. No pedimos registro ni contraseña.</p>
        </div>

        <div>
          <label htmlFor="name" className="text-lg font-semibold">¿A nombre de quién? *</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="Tu nombre" className={field} aria-invalid={!!errs.name} />
          {errs.name && <p className="mt-1 text-sm font-medium text-red-800">{errs.name}</p>}
        </div>

        <fieldset>
          <legend className="text-lg font-semibold">¿Cómo quieres recibirlo?</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2" role="radiogroup">
            <Option on={!delivery} label="Recoger" sub="Pasas por él a la cafetería" set={() => setMode("Recoger")} />
            <Option on={delivery} label="Entrega a domicilio" sub="Te lo llevamos" set={() => setMode("Entrega a domicilio")} />
          </div>
        </fieldset>

        {delivery && (
          <div className="anim-fade space-y-3 rounded-3xl bg-sand/60 p-5">
            <label htmlFor="addr" className="text-lg font-semibold">Dirección o referencia *</label>
            <textarea id="addr" rows={3} value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Calle, número, colonia y una referencia para encontrarte" className={field} aria-invalid={!!errs.addr} />
            {errs.addr && <p className="text-sm font-medium text-red-800">{errs.addr}</p>}
            <div className="rounded-2xl border border-dashed border-eter/40 p-4">
              <p className="font-semibold">Compartir mi ubicación <span className="font-normal text-graphite/70">(opcional)</span></p>
              <p className="text-sm text-graphite/70">Nos ayuda a encontrarte más rápido. Puedes omitirla y solo escribir tu dirección.</p>
              <button type="button" onClick={share} disabled={loc === "loading"} className="mt-3 min-h-11 rounded-full border border-eter px-5 font-semibold text-eter hover:bg-ivory">
                {loc === "loading" ? "Buscando ubicación…" : loc === "ok" ? "Ubicación compartida" : "Compartir mi ubicación"}
              </button>
              {(loc === "ok" || loc === "approximate") && coordinates && <div className="mt-2 space-y-2 text-sm text-eter">
                <p className="font-semibold">Coordenadas capturadas por el navegador.</p>
                {accuracy !== null && <p className={accuracy > 100 ? "font-semibold text-amber-800" : "text-graphite/75"}>Precisión estimada: aproximadamente {Math.round(accuracy)} metros.</p>}
                {addressStatus === "loading" && <p className="text-graphite/75">Identificando calle, colonia y ciudad…</p>}
                {addressStatus === "ok" && <p className="font-semibold text-green-800">Dirección aproximada encontrada. Revísala y corrígela si no corresponde.</p>}
                {addressStatus === "not-found" && <p className="text-graphite/80">No pudimos identificar la calle. Escribe la dirección manualmente; el punto del mapa queda como referencia.</p>}
                {addressStatus === "low-accuracy" && <p className="rounded-xl bg-amber-50 p-3 text-amber-900">La computadora no está proporcionando una ubicación suficientemente precisa para identificar tu calle. Esto suele ocurrir cuando el equipo usa la red Wi-Fi o la dirección IP en lugar de un GPS. Escribe tu dirección manualmente o realiza el pedido desde un celular con ubicación activada.</p>}
                <a className="inline-block underline" href={`https://www.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}`} target="_blank" rel="noreferrer">Comprobar punto en Google Maps</a>
                <p className="text-xs text-graphite/60">La precisión depende del dispositivo y del navegador. La dirección de OpenStreetMap es orientativa; confirma calle y colonia antes de enviar.</p>
              </div>}
              {loc === "denied" && <p className="mt-2 text-sm text-graphite/80">No pudimos obtener tu ubicación. Revisa el permiso del navegador o escribe tu dirección arriba.</p>}
            </div>
          </div>
        )}

        <fieldset>
          <legend className="text-lg font-semibold">Método de pago</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2" role="radiogroup">
            <Option on={pay === "Efectivo"} label="Efectivo" set={() => setPay("Efectivo")} />
            <Option on={pay === "Transferencia"} label="Transferencia" set={() => setPay("Transferencia")} />
          </div>
        </fieldset>

        <div>
          <label htmlFor="notes" className="text-lg font-semibold">Notas adicionales <span className="font-normal text-graphite/70">(opcional)</span></label>
          <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Algo que debamos saber sobre tu pedido" className={field} />
        </div>
      </div>

      <aside className="h-fit rounded-3xl bg-sand/60 p-5 ring-1 ring-beige lg:sticky lg:top-24">
        <h2 className="text-3xl font-semibold text-eter-deep">Resumen</h2>
        <ul className="mt-3 divide-y divide-beige">
          {lines.map(([p, q, preferences]) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <img src={p.img} alt="" className="h-14 w-14 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.name}</p>
                <p className="text-sm text-graphite/70">{q} × {money(p.price)}</p>
                {preferences && <p className="text-xs text-eter/80">{preferences}</p>}
              </div>
              <span className="font-bold tabular-nums">{money(p.price * q)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-beige pt-3 text-sm text-graphite/80">
          <div className="flex justify-between"><dt>Modalidad</dt><dd>{mode}</dd></div>
          <div className="flex justify-between"><dt>Pago</dt><dd>{pay}</dd></div>
        </dl>
        <div className="mt-3 flex items-baseline justify-between border-t border-beige pt-3">
          <span className="text-lg font-semibold">Total</span>
          <span className="font-serif text-4xl font-bold text-eter-deep tabular-nums">{money(total)}</span>
        </div>
        <button type="submit" disabled={submitting} className="mt-5 min-h-14 w-full rounded-full bg-eter text-lg font-semibold text-ivory transition hover:bg-eter-deep active:scale-[.98] disabled:opacity-60">{submitting ? "Registrando pedido…" : `Confirmar pedido · ${money(total)}`}</button>
        <button type="button" onClick={onBack} className="mt-2 min-h-11 w-full font-semibold text-eter underline underline-offset-4">Modificar mi pedido</button>
      </aside>
    </form>
  )
}

/* ---------------- Confirmation ---------------- */
function Done({ order, onNew, onWhatsApp }: { order: CustomerOrder; onNew: () => void; onWhatsApp: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 text-center sm:px-6">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#223a29" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      </div>
      <h1 className="mt-5 text-5xl font-semibold text-eter-deep">¡Gracias, {order.name}!</h1>
      <p className="mt-2 text-lg text-graphite/80">Tu pedido está confirmado. Pedido <strong>{order.n}</strong></p>
      <div className="mt-7 rounded-3xl bg-sand/60 p-5 text-left ring-1 ring-beige">
        <ul className="divide-y divide-beige">
          {order.lines.map(([p, q, preferences]) => (
            <li key={p.id} className="flex flex-col gap-1 py-2"><div className="flex justify-between gap-3"><span>{q} × {p.name}</span><span className="font-semibold tabular-nums">{money(p.price * q)}</span></div>{preferences && <span className="text-xs text-graphite/70">{preferences}</span>}</li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-beige pt-3 text-sm"><span>{order.mode}</span><span>Pago: {order.pay.toLowerCase()}</span></div>
        {order.address && <p className="mt-2 text-sm text-graphite/80">Dirección: {order.address}</p>}
        {order.latitude !== null && order.longitude !== null && <a className="mt-2 inline-block text-sm font-semibold text-eter underline" href={`https://www.google.com/maps?q=${order.latitude},${order.longitude}`} target="_blank" rel="noreferrer">Abrir ubicación compartida</a>}
        {order.notes && <p className="mt-2 text-sm text-graphite/80">Notas: {order.notes}</p>}
        <div className="mt-2 flex items-baseline justify-between"><span className="text-lg font-semibold">Total</span><span className="font-serif text-4xl font-bold text-eter-deep">{money(order.total)}</span></div>
      </div>
      <p className="mt-5 rounded-2xl border border-champagne/50 px-4 py-3 text-sm text-graphite/75">Tu pedido está preparado. WhatsApp se abrirá con todos los datos para que puedas enviarlo a ÉTER Café. Recuerda tocar “Enviar” dentro de WhatsApp para completar el envío.</p>
      {WHATSAPP_NUMBER ? <button type="button" onClick={onWhatsApp} className="mt-4 min-h-14 rounded-full bg-[#25D366] px-8 text-lg font-semibold text-white hover:brightness-95">Enviar pedido por WhatsApp</button> : <p className="mt-4 text-sm font-semibold text-red-800">Falta configurar el número de WhatsApp de ÉTER en el archivo .env.</p>}
      <button type="button" onClick={onNew} className="mt-6 min-h-14 rounded-full bg-eter px-10 text-lg font-semibold text-ivory hover:bg-eter-deep">Volver al menú</button>
    </div>
  )
}
