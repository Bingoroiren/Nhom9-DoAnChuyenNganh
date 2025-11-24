import { Link } from 'react-router-dom'
import { Sun, Moon, Coffee } from 'lucide-react'

export default function Header({ dark, toggleDark }) {
  return (
    <header className="mb-10 flex justify-between items-start">
      <div>
        <Link to="/" className="flex items-center gap-2 group">
          <Coffee 
            className="w-8 h-8 text-emerald-600 group-hover:rotate-12 transition-transform" 
          />
          <h1 className="text-3xl font-bold">
            Drink Forecast
          </h1>
        </Link>
        <p className={`mt-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
          Tư vấn & dự đoán tiêu thụ cho cửa hàng đồ uống
        </p>
      </div>
      
      <nav className="flex items-center gap-4">
        {/* Thêm navigation links ở đây nếu cần */}
        {/* <Link to="/stats" className="hover:text-primary-500">Thống kê</Link> */}
        
        <button
          onClick={toggleDark}
          className={`p-2 rounded-full transition-colors ${
            dark 
              ? 'bg-yellow-400 text-slate-900 hover:bg-yellow-300' 
              : 'bg-slate-800 text-white hover:bg-slate-700'
          }`}
          aria-label="Toggle dark mode"
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </nav>
    </header>
  )
}