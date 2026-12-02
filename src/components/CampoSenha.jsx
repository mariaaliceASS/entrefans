import { useState } from 'react'

/** Campo de senha com ícone para mostrar/esconder o que foi digitado. Recebe os mesmos atributos de um <input>. */
export default function CampoSenha(props) {
  const [visivel, setVisivel] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={visivel ? 'text' : 'password'} className="input pr-12" />
      <button type="button" onClick={() => setVisivel(!visivel)} title={visivel ? 'Esconder senha' : 'Mostrar senha'}
        aria-label={visivel ? 'Esconder senha' : 'Mostrar senha'} className="absolute inset-y-0 right-0 px-3 text-lg">
        {visivel ? '🙈' : '👁️'}
      </button>
    </div>
  )
}
