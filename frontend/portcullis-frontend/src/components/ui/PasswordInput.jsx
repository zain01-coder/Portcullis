import { useState } from 'react'
import Button from './Button.jsx'
import TextInput from './TextInput.jsx'

// A TextInput for passwords with a Show / Hide button inside it. Takes the same props as TextInput.
export default function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <TextInput type={visible ? 'text' : 'password'} spellCheck={false} className={`pr-16 ${className}`} {...props} />
      <Button
        variant="ghost"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((v) => !v)}
        className="absolute top-1/2 right-1.5 h-7 -translate-y-1/2 !px-2"
      >
        {visible ? 'Hide' : 'Show'}
      </Button>
    </div>
  )
}
