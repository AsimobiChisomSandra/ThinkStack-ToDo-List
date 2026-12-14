import { useState } from 'react'
import { EyeIcon, EyeOffIcon } from './Icons'

export default function PasswordInput({ id, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="pw-field">
      <input id={id} type={show ? 'text' : 'password'}
        autoComplete={autoComplete} value={value} onChange={onChange} />
      <button type="button" className="pw-toggle"
        aria-label={show ? 'Hide password' : 'Show password'}
        onClick={() => setShow((s) => !s)}>
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  )
}