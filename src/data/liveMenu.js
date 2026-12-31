// Menü, SiparişGeldi'deki QR menüden canlı gelir. Fiyat, fotoğraf ya da ürün değiştirmek için
// siparisgeldi.net > QR menü sayfasını kullanın; site 1 dakika içinde kendiliğinden güncellenir.
export const MENU_CODE = 'FPTCPMiNjL'
export const MENU_URL = `https://www.siparisgeldi.net/m/${MENU_CODE}`
const DATA_URL = `${MENU_URL}/menu.json`

// Ana sayfadaki "Favori fincanlar" (QR menüdeki adlarıyla). Menüden kalkan ürün burada da görünmez.
const FAVORITES = ['Latte', 'Cappuccino', 'Americano', 'Espresso', 'Türk Kahvesi', 'Latte Ice', 'Antep Fıstıklı Latte', 'San Sebastian']

const RENAME = { Cardato: 'Cortado' }

export async function fetchMenu(signal) {
  const res = await fetch(DATA_URL, { signal, cache: 'no-store' })
  if (!res.ok) throw new Error(`Menü alınamadı (HTTP ${res.status})`)
  const data = await res.json()
  if (!Array.isArray(data.categories) || !data.categories.length) throw new Error('Menü boş geldi')
  return data.categories.map((c) => ({
    ...c,
    items: c.items.map((i) => ({ ...i, name: RENAME[i.name] || i.name.replace(/^(.*) Ice$/, 'Ice $1') })),
  }))
}

/** Sayfa verisi: 60 saniyede bir tazelenir. Menüye ulaşılamazsa son iyi sayfa yayında kalır. */
export async function menuStaticProps() {
  try {
    return { props: { categories: await fetchMenu(AbortSignal.timeout(8000)) }, revalidate: 60 }
  } catch (err) {
    // Yayına alırken menü kapalıysa site yine de kurulsun; açılınca ilk ziyarette dolar.
    if (process.env.NEXT_PHASE === 'phase-production-build') return { props: { categories: [] }, revalidate: 10 }
    throw err
  }
}

export function favorites(categories) {
  const all = categories.flatMap((c) => c.items.map((i) => ({ ...i, category: c.name })))
  return FAVORITES.map((n) => all.find((i) => i.name === (n.endsWith(' Ice') ? `Ice ${n.slice(0, -4)}` : n) && i.image)).filter(Boolean)
}

export const tl = (n) => `${Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`
