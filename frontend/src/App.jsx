import { useState } from 'react'
import Header from './components/layout/Header.jsx'
import Footer  from './components/layout/Footer.jsx'
import ChatSection from './components/features/ChatSection.jsx'
import TrainSection from './components/features/TrainSection.jsx'
import PredictSection from './components/features/PredictSection.jsx'
import ModelSection from './components/features/ModelSection.jsx'

function App() {
  const [dark, setDark] = useState(true)
  const [activeTab, setActiveTab] = useState('predict')
  const [trainedModelId, setTrainedModelId] = useState(null)

  const toggleDark = () => setDark(!dark)

  const handleTrainComplete = (modelId) => {
    setTrainedModelId(modelId)
    // Auto switch to predict tab
    setTimeout(() => {
      setActiveTab('predict')
    }, 2000)
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      dark 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 text-slate-900'
    }`}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Header dark={dark} toggleDark={toggleDark} />

        {/* Tab Navigation */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'predict', label: ' Dự đoán', icon: '' },
            { id: 'train', label: ' Huấn luyện', icon: '' },
            { id: 'models', label: 'Quản lý Models', icon: '' },
            { id: 'chat', label: 'Tư vấn', icon: '' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? dark
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-indigo-500 text-white shadow-lg'
                  : dark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="grid gap-6">
          {activeTab === 'predict' && (
            <div className="grid md:grid-cols-2 gap-6">
              <PredictSection dark={dark} defaultModelId={trainedModelId} />
              <div className={`rounded-2xl p-6 ${
                dark ? 'bg-slate-800/70 backdrop-blur-md' : 'bg-white/70 backdrop-blur-md'
              }`}>
                <h3 className="text-lg font-semibold mb-4">Hướng dẫn sử dụng</h3>
                <div className="space-y-3 text-sm opacity-90">
                  <div>
                    <strong>1. Chọn Model:</strong> Chọn model đã train từ dropdown
                  </div>
                  <div>
                    <strong>2. Nhập thông tin:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>Ngày cần dự đoán</li>
                      <li>Tên sản phẩm (VD: Trà sữa)</li>
                      <li>Giá bán, khuyến mãi</li>
                      <li>Thời tiết, ngày lễ</li>
                    </ul>
                  </div>
                  <div>
                    <strong>3. Nhận kết quả:</strong> Hệ thống sẽ dự đoán số lượng bán
                  </div>
                </div>

                <div className={`mt-4 p-3 rounded-xl text-xs ${
                  dark ? 'bg-slate-700/50' : 'bg-blue-50'
                }`}>
                  <strong> Tips:</strong> Dữ liệu càng đầy đủ, kết quả càng chính xác!
                </div>
              </div>
            </div>
          )}

          {activeTab === 'train' && (
            <div className="grid md:grid-cols-2 gap-6">
              <TrainSection dark={dark} onTrainComplete={handleTrainComplete} />
              <div className={`rounded-2xl p-6 ${
                dark ? 'bg-slate-800/70 backdrop-blur-md' : 'bg-white/70 backdrop-blur-md'
              }`}>
                <h3 className="text-lg font-semibold mb-4"> Yêu cầu dữ liệu CSV</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <strong className="text-emerald-500">Cột bắt buộc:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1 opacity-90">
                      <li><code>date</code> - Ngày (YYYY-MM-DD)</li>
                      <li><code>product</code> - Tên sản phẩm</li>
                      <li><code>qty</code> - Số lượng bán</li>
                    </ul>
                  </div>
                  
                  <div>
                    <strong className="text-blue-500">Cột tùy chọn:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1 opacity-90">
                      <li><code>price</code> - Giá bán</li>
                      <li><code>promo</code> - Khuyến mãi (0/1)</li>
                      <li><code>weather</code> - Thời tiết</li>
                      <li><code>holiday</code> - Ngày lễ (0/1)</li>
                    </ul>
                  </div>

                  <div className={`p-3 rounded-xl ${
                    dark ? 'bg-slate-700/50' : 'bg-amber-50'
                  }`}>
                    <strong>Lưu ý:</strong>
                    <ul className="mt-1 space-y-1 text-xs opacity-90">
                      <li>• File CSV phải có ít nhất 10 dòng dữ liệu</li>
                      <li>• Định dạng ngày: YYYY-MM-DD</li>
                      <li>• Số lượng phải là số dương</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <ModelSection dark={dark} />
          )}

          {activeTab === 'chat' && (
            <div className="grid md:grid-cols-2 gap-6">
              <ChatSection dark={dark} />
              <div className={`rounded-2xl p-6 ${
                dark ? 'bg-slate-800/70 backdrop-blur-md' : 'bg-white/70 backdrop-blur-md'
              }`}>
                <h3 className="text-lg font-semibold mb-4">Trợ lý AI</h3>
                <div className="space-y-3 text-sm opacity-90">
                  <p>
                    Hỏi tôi về:
                  </p>
                  <ul className="list-disc list-inside space-y-2">
                    <li>Phân tích hiệu suất model</li>
                    <li>Đề xuất cải thiện doanh số</li>
                    <li>Tối ưu chiến lược khuyến mãi</li>
                    <li>Dự báo xu hướng thị trường</li>
                    <li>Lời khuyên về menu & giá cả</li>
                  </ul>

                  <div className={`mt-4 p-3 rounded-xl ${
                    dark ? 'bg-slate-700/50' : 'bg-indigo-50'
                  }`}>
                    <strong>Ví dụ câu hỏi:</strong>
                    <ul className="mt-2 space-y-1 text-xs opacity-90">
                      <li>"Nên khuyến mãi gì vào mùa hè?"</li>
                      <li>"Sản phẩm nào bán chạy nhất?"</li>
                      <li>"Thời tiết ảnh hưởng thế nào?"</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <Footer dark={dark} />
      </div>

      {/* Toast Notifications */}
      {trainedModelId && (
        <div className="fixed bottom-4 right-4 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-lg animate-slide-up">
          Model đã được huấn luyện thành công!
        </div>
      )}
    </div>
  )
}

export default App