export default function Footer({ dark }) {
  const currentYear = new Date().getFullYear()
  
  return (
    <footer className={`mt-12 text-center text-sm ${dark ? 'text-slate-500' : 'text-slate-500'}`}>
      <div className="flex items-center justify-center gap-1">
        <span>Đồ án chuyên ngành • {currentYear}</span>
      </div>
    </footer>
  )
}
