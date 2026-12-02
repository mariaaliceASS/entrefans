// Cores e fontes do visual do site
export default {
  content: ['./index.html', './src/**/*.jsx'],
  theme: {
    extend: {
      colors: {
        fundo: '#13121b',
        caixa: '#1c1a24',
        texto: '#e5e0ee',
        suave: '#a9a2b6',
        roxo: '#b14cff',
        'roxo-escuro': '#4b1a8f',
        rosa: '#ffb0cd',
        ciano: '#4cd7f6',
        erro: '#ff8a80',
      },
      fontFamily: { titulo: ['Outfit', 'sans-serif'], mono: ['Space Mono', 'monospace'] },
    },
  },
}
