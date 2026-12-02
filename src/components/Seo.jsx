import { useEffect } from 'react'

// Troca o content de uma <meta> do index.html
function setMeta(atributo, nome, valor) {
  document.head.querySelector(`meta[${atributo}="${nome}"]`)?.setAttribute('content', valor)
}

// SEO por tela: título, descrição e Open Graph (as tags fixas ficam no index.html)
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
