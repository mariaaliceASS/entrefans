import { useEffect } from 'react'

/** Troca o conteúdo de uma tag <meta> do index.html. */
function setMeta(atributo, nome, valor) {
  document.head.querySelector(`meta[${atributo}="${nome}"]`)?.setAttribute('content', valor)
}

/**
 * SEO/GEO por tela (SPA): atualiza o <title>, a descrição e as tags Open Graph (og:).
 * As tags fixas de autoria/plágio e as OG padrão ficam no index.html.
 */
export default function Seo({ titulo, descricao }) {
  useEffect(() => {
    document.title = `${titulo} | EntreFans`
    setMeta('name', 'description', descricao)
    setMeta('property', 'og:title', document.title)
    setMeta('property', 'og:description', descricao)
    setMeta('property', 'og:url', window.location.href)
  }, [titulo, descricao])
  return null
}
