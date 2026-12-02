// Todas as chamadas AJAX ao PHP passam por aqui
async function requisicao(metodo, url, dados) {
  const ehArquivo = dados instanceof FormData
  const resp = await fetch('/api' + url, {
    method: metodo,
    credentials: 'include',
    headers: ehArquivo
      ? { 'X-Requested-With': 'XMLHttpRequest' }
      : { 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/json' },
    body: ehArquivo ? dados : dados && JSON.stringify(dados),
  })
  const json = await resp.json().catch(() => ({}))
  if (!resp.ok) throw new Error(json.erro || 'Erro inesperado.')
  return json
}

export const api = {
  get: url => requisicao('GET', url),
  post: (url, dados = {}) => requisicao('POST', url, dados),
  put: (url, dados) => requisicao('PUT', url, dados),
  del: url => requisicao('DELETE', url),
}

// Validações do front (o PHP valida de novo)
export const emailValido = email => /^\S+@\S+\.\S+$/.test(email.trim())

export function validarSenha(senha, confirmar) {
  if (senha.length < 8) return 'A senha deve ter ao menos 8 caracteres.'
  if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return 'Use letras e números na senha.'
  if (senha !== confirmar) return 'As senhas não conferem.'
  return ''
}

// Ex.: "sáb., 06/12"
export function dataRole(quando) {
  if (!quando) return 'Sem data'
  return new Date(quando + 'T12:00').toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  })
}
