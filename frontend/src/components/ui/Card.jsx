export default function Card({ 
  title, 
  icon,
  children, 
  dark = false,
  className = '',
  hoverable = false,
}) {
  return (
    <div 
      className={`
        card 
        ${dark ? 'glass-dark text-slate-100' : 'glass'} 
        ${hoverable ? 'card-hover cursor-pointer' : ''}
        ${className}
      `}
    >
      {title && (
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          {icon && <span>{icon}</span>}
          {title}
        </h2>
      )}
      {children}
    </div>
  )
}

// Sub-components cho flexibility
Card.Header = function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  )
}

Card.Body = function CardBody({ children, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {children}
    </div>
  )
}

Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 ${className}`}>
      {children}
    </div>
  )
}