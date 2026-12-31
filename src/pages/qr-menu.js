import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import Head from 'next/head'
import Image from 'next/image'
import { site } from '../data/site'
import { fetchMenu, menuStaticProps, MENU_URL, tl } from '../data/liveMenu'
import PageHero from '../components/PageHero'
import MenuItemSheet from '../components/MenuItemSheet'
import { Printer, WhatsApp, Cup } from '../components/Icons'

export const getStaticProps = menuStaticProps

function Price({ item }) {
  if (!item.available) return <span className="mt-2 block text-sm font-bold text-ink-500">Tükendi</span>
  if (!item.sizes.length) return <span className="mt-2 block font-serif text-xl font-semibold text-caramel-600">{tl(item.price)}</span>
  return (
    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5">
      {item.sizes.map((s) => (
        <span key={s.label} className="whitespace-nowrap">
          <span className="text-xs font-semibold text-ink-500">{s.label}</span>{' '}
          <span className="font-serif text-xl font-semibold text-caramel-600">{s.available ? tl(s.price) : 'Tükendi'}</span>
        </span>
      ))}
    </span>
  )
}

function MenuItem({ item, i, onOpen }) {
  return (
    <li className="pop-in" style={{ '--delay': `${Math.min(i, 8) * 40}ms` }}>
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="print-plain group flex h-full w-full items-center gap-4 rounded-3xl bg-white p-3 pr-5 text-left shadow-[0_12px_40px_-30px_rgba(15,27,45,.6)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-30px_rgba(15,27,45,.7)]"
      >
        <span className="no-print relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink-50 text-ink-300">
          {item.image ? (
            <Image src={item.image} alt="" width={112} height={112} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          ) : (
            <Cup className="h-9 w-9" />
          )}
        </span>
        <span className="block min-w-0 flex-1">
          <span className="block font-serif text-xl font-semibold leading-tight text-ink-900">{item.name}</span>
          {item.description && <span className="mt-1 line-clamp-2 text-sm leading-snug text-ink-500">{item.description}</span>}
          <Price item={item} />
        </span>
      </button>
    </li>
  )
}

export default function QrMenuPage({ categories: initial = [] }) {
  const [categories, setCategories] = useState(initial)
  const [active, setActive] = useState(String(initial[0]?.id || ''))
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const tabsRef = useRef(null)
  const clickLock = useRef(false)

  // Sayfa açıkken de fiyatlar taze kalsın: açılışta ve sekmeye dönünce yenile
  useEffect(() => {
    let last = 0
    const load = () => {
      if (document.hidden || Date.now() - last < 60000) return
      last = Date.now()
      fetchMenu().then(setCategories).catch(() => {})
    }
    load()
    document.addEventListener('visibilitychange', load)
    return () => document.removeEventListener('visibilitychange', load)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    if (!q) return categories
    return categories
      .map((c) => ({
        ...c,
        items: c.items.filter((i) => `${i.name} ${i.description}`.toLocaleLowerCase('tr').includes(q)),
      }))
      .filter((c) => c.items.length)
  }, [query, categories])

  // Kaydırırken aktif kategoriyi takip et
  useEffect(() => {
    const sections = filtered.map((c) => document.getElementById(`kategori-${c.id}`)).filter(Boolean)
    if (!sections.length) return
    const io = new IntersectionObserver(
      (entries) => {
        if (clickLock.current) return
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id.replace('kategori-', ''))
      },
      { rootMargin: '-160px 0px -55% 0px' }
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [filtered])

  // Aktif sekmeyi görünür alana kaydır
  useEffect(() => {
    const btn = tabsRef.current?.querySelector(`[data-id="${active}"]`)
    if (btn) btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [active])

  const jump = (id) => {
    setActive(id)
    clickLock.current = true
    const el = document.getElementById(`kategori-${id}`)
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 150
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
    setTimeout(() => (clickLock.current = false), 900)
  }

  let counter = 0

  return (
    <>
      <Head>
        <title>Menü ve Fiyatlar | Pion Coffee</title>
        <meta name="description" content="Pion Coffee güncel menü ve fiyat listesi: sıcak ve soğuk kahveler, Türk kahvesi, matcha, milkshake, tatlı ve sandviçler." />
        <link rel="canonical" href={`${site.url}/qr-menu/`} />
      </Head>

      <PageHero compact eyebrow="Pion Coffee menü" title="Bugün ne" accent="içiyoruz?" description="Güncel fiyatlarımız burada. Kategori seç ya da aradığını yaz, ayrıntı için ürüne dokun." />

      {/* Yapışkan sekmeler + arama */}
      <div className="no-print sticky-under-header sticky z-30 border-b border-ink-900/5 bg-foam/85 backdrop-blur-xl">
        <div className="container-custom flex items-center gap-3 py-3">
          <div ref={tabsRef} className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
            {filtered.map((c) => (
              <button
                key={c.id}
                data-id={c.id}
                type="button"
                onClick={() => jump(String(c.id))}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ${
                  active === String(c.id) ? 'bg-ink-900 text-white shadow-lg' : 'bg-white text-ink-600 hover:bg-ink-100'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
          <label className="relative hidden sm:block">
            <span className="sr-only">Menüde ara</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ara…"
              className="w-44 rounded-full border border-ink-900/10 bg-white px-4 py-2 text-sm outline-none transition focus:w-56 focus:border-caramel-400"
            />
          </label>
        </div>
        <div className="container-custom pb-3 sm:hidden">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Menüde ara… (ör. latte)"
            aria-label="Menüde ara"
            className="w-full rounded-full border border-ink-900/10 bg-white px-4 py-2.5 text-sm outline-none focus:border-caramel-400"
          />
        </div>
      </div>

      <section className="pb-24 pt-10">
        <div className="container-custom max-w-4xl">
          {categories.length === 0 && (
            <p className="py-20 text-center text-lg text-ink-500">
              Menü şu an yüklenemedi. <a href={MENU_URL} className="font-bold text-caramel-600 underline">QR menüyü aç</a>
            </p>
          )}
          {categories.length > 0 && filtered.length === 0 && (
            <p className="py-20 text-center text-ink-400">
              &ldquo;{query}&rdquo; için sonuç bulunamadı.
            </p>
          )}
          {filtered.map((c) => (
            <div key={c.id} id={`kategori-${c.id}`} className="mb-14 scroll-mt-40">
              <div className="mb-5 flex items-end justify-between gap-4 border-b border-ink-900/10 pb-4">
                <div>
                  <h2 className="display text-4xl text-ink-900 sm:text-5xl">{c.name}</h2>
                </div>
                <span className="font-serif text-4xl italic text-ink-900/10">{String(c.items.length).padStart(2, '0')}</span>
              </div>
              <ul key={`${c.id}-${query}`} className="grid gap-3 sm:grid-cols-2">
                {c.items.map((item) => (
                  <MenuItem key={item.id} item={item} i={counter++} onOpen={setOpen} />
                ))}
              </ul>
            </div>
          ))}

          <div className="no-print mt-6 flex flex-col items-center gap-4 rounded-4xl bg-ink-900 p-8 text-center text-white sm:flex-row sm:justify-between sm:text-left">
            <div>
              <p className="font-serif text-2xl">Sorunuz mu var?</p>
              <p className="mt-1 text-sm text-white/70">Fiyatlara KDV dahildir. {site.addressShort}</p>
            </div>
            <div className="flex gap-3">
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-caramel">
                <WhatsApp className="h-4 w-4" /> WhatsApp
              </a>
              <button type="button" onClick={() => window.print()} className="btn btn-ghost-light">
                <Printer className="h-4 w-4" /> Yazdır
              </button>
            </div>
          </div>
        </div>
      </section>

      <MenuItemSheet item={open} onClose={close} />
    </>
  )
}
