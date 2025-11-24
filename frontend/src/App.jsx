import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'

// Layout components
import { Header, Footer } from '@components/layout'

// Feature components
import { ChatSection, TrainSection, PredictSection } from '@components/features'

// Pages (nếu muốn thêm trang sau này)
// import StatsPage from './pages/StatsPage'

function HomePage({ dark }) {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      <ChatSection dark={dark} />
      <TrainSection dark={dark} />
      <PredictSection dark={dark} />
    </div>
  )
}

export default function App() {
  const [dark, setDark] = useState(() => {
    // Lấy từ localStorage nếu có
    const saved = localStorage.getItem('darkMode')
    return saved ? JSON.parse(saved) : false
  })

  // Sync dark mode với body class và localStorage
  useEffect(() => {
    document.body.classList.toggle('dark', dark)
    localStorage.setItem('darkMode', JSON.stringify(dark))
  }, [dark])

  const toggleDark = () => setDark(prev => !prev)

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <Header dark={dark} toggleDark={toggleDark} />
      
      <main>
        <Routes>
          <Route path="/" element={<HomePage dark={dark} />} />
          {/* Thêm routes mới ở đây */}
          {/* <Route path="/stats" element={<StatsPage dark={dark} />} /> */}
        </Routes>
      </main>
      
      <Footer dark={dark} />
    </div>
  )
}