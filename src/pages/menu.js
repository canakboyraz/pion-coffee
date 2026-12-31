// /menu → /qr-menu yönlendirmesi next.config.js'te tanımlı; bu sayfa yedek olarak aynı menüyü gösterir.
import { menuStaticProps } from '../data/liveMenu'
export { default } from './qr-menu'
export const getStaticProps = menuStaticProps
