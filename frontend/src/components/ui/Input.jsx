// src/components/ui/Input.jsx
export function Input({ type = "text", placeholder, value, onChange, ...props }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="input"
      {...props}
    />
  );
}

export function Textarea({ placeholder, value, onChange, rows = 4, ...props }) {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className="textarea"
      {...props}
    />
  );
}