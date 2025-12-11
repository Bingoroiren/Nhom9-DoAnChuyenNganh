import { Coffee, Sun, Moon } from 'lucide-react'

export default function Header({ dark, toggleDark }) {
  return (
    <header className="mb-10 flex justify-between items-start">
      <div>
        <div className="flex items-center gap-2 group">
          
          <h1 className="text-3xl font-bold">
            Drink Forecast
          </h1>
        </div>
        <p className={`mt-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
          Tư vấn & dự đoán tiêu thụ cho cửa hàng đồ uống
        </p>
      </div>
      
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
    </header>
  )
}