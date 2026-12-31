import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { tl } from '../data/liveMenu'
import { Close } from './Icons'

/** Ürüne dokununca açılan ayrıntı: büyük fotoğraf, boylar, seçenekler, alerjenler. */
export default function MenuItemSheet({ item, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!item) return
    const before = document.activeElement
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      before?.focus?.({ preventScroll: true })
    }
  }, [item, onClose])

  if (!item) return null
  const rows = item.sizes.length ? item.sizes : [{ label: 'Fiyat', price: item.price, available: item.available }]

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink-950/70 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="urun-adi"
        onClick={(e) => e.stopPropagation()}
        className="sheet-in relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-4xl bg-white sm:rounded-4xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-900 shadow-lg"
        >
          <Close className="h-5 w-5" />
        </button>
        {item.image && (
          <div className="relative aspect-[4/3] bg-ink-50">
            <Image src={item.image} alt={item.name} fill sizes="(max-width: 512px) 100vw, 512px" className="object-cover" />
          </div>
        )}
        <div className={`p-6 sm:p-8 ${item.image ? '' : 'pt-16'}`}>
          <h2 id="urun-adi" className="font-serif text-3xl font-semibold text-ink-900">{item.name}</h2>
          {item.description && <p className="mt-3 leading-relaxed text-ink-500">{item.description}</p>}
          <dl className="mt-6 divide-y divide-ink-900/10 border-y border-ink-900/10">
            {rows.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between py-3">
                <dt className="font-semibold text-ink-700">{s.label}</dt>
                <dd className="font-serif text-2xl font-semibold text-caramel-600">{s.available ? tl(s.price) : 'Tükendi'}</dd>
              </div>
            ))}
          </dl>
          {item.options.map((g) => (
            <div key={g.name} className="mt-5">
              <h3 className="text-sm font-bold text-ink-900">{g.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">
                {g.choices.map((c) => (c.price ? `${c.name} (+${tl(c.price)})` : c.name)).join(', ')}
              </p>
            </div>
          ))}
          {(item.allergens.length > 0 || item.info || item.calories != null) && (
            <div className="mt-5 text-sm leading-relaxed text-ink-500">
              {item.allergens.length > 0 && <p><strong className="text-ink-900">Alerjen:</strong> {item.allergens.join(', ')}</p>}
              {item.calories != null && <p><strong className="text-ink-900">Kalori:</strong> {item.calories} kcal</p>}
              {item.info && <p>{item.info}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
