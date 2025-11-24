import { forwardRef } from 'react'

const Input = forwardRef(function Input({
  label,
  error,
  dark = false,
  className = '',
  type = 'text',
  ...props
}, ref) {
  const baseClass = dark ? 'input-dark' : 'input-light'
  const errorClass = error ? 'border-red-500 focus:ring-red-500' : ''
  
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium mb-1">
          {label}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={`${baseClass} ${errorClass} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-500">{error}</p>
      )}
    </div>
  )
})

export default Input

// Textarea variant
export const Textarea = forwardRef(function Textarea({
  label,
  error,
  dark = false,
  className = '',
  rows = 4,
  ...props
}, ref) {
  const baseClass = dark ? 'input-dark' : 'input-light'
  const errorClass = error ? 'border-red-500 focus:ring-red-500' : ''
  
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium mb-1">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={`${baseClass} ${errorClass} ${className} resize-none`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-500">{error}</p>
      )}
    </div>
  )
})

// File input variant - với forwardRef
export const FileInput = forwardRef(function FileInput({
  label,
  accept,
  dark = false,
  onChange,
  className = '',
  ...props
}, ref) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium mb-1">
          {label}
        </label>
      )}
      <input
        ref={ref}
        type="file"
        accept={accept}
        onChange={onChange}
        className={`w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0
                   file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200
                   ${dark ? 'text-slate-300 file:bg-slate-700 file:text-slate-200' : ''}
                   ${className}`}
        {...props}
      />
    </div>
  )
})