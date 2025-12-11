// src/components/ui/Button.jsx
export function Button({ children, type = "button", onClick, disabled, ...props }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn"
      {...props}
    >
      {children}
    </button>
  );
}
export default Button;