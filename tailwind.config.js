/** Tailwind: só as cores e fontes do visual Y2K do EntreFans. */
export default {
  content: ['./index.html', './src/**/*.jsx'],
  theme: {
    extend: {
      colors: {
        fundo: '#13121b',       // fundo da página
        caixa: '#1c1a24',       // fundo dos cards
        texto: '#e5e0ee',
        suave: '#a9a2b6',       // textos secundários
        roxo: '#b14cff',        // cor principal
        'roxo-escuro': '#4b1a8f',
        rosa: '#ffb0cd',
        ciano: '#4cd7f6',
        erro: '#ff8a80',
      },
      fontFamily: { titulo: ['Outfit', 'sans-serif'], mono: ['Space Mono', 'monospace'] },
    },
  },
}
