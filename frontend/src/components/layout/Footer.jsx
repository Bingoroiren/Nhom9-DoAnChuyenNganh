export default function Footer({ dark }) {
  
  return (
    <footer className={`mt-12 text-center text-sm ${dark ? 'text-slate-500' : 'text-slate-500'}`}>
      <div className="flex items-center justify-center gap-1">
       <span>Nhóm 9 đồ án chuyên ngành</span>
      </div>
    </footer>
  )
}