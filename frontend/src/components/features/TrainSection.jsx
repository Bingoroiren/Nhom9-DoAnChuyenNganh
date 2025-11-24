import { useState, useRef } from 'react'
import { Upload, CheckCircle, AlertCircle } from 'lucide-react'
import { Card, Button, FileInput } from '@components/ui'
import { trainModel } from '@services/api'
import useApi from '@hooks/useApi'

export default function TrainSection({ dark }) {
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const { execute, data: metrics, loading, error } = useApi(trainModel)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Vui lòng chọn file CSV trước!')
      return
    }
    
    try {
      await execute(selectedFile)
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      // Error đã được handle trong useApi
    }
  }

  return (
    <Card title="Huấn luyện từ CSV" icon={<Upload size={20} />} dark={dark}>
      <div className="space-y-4">
        <FileInput
          ref={fileInputRef}
          accept=".csv"
          dark={dark}
          onChange={handleFileChange}
        />
        
        {selectedFile && (
          <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            📄 {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
          </p>
        )}

        <Button
          variant="success"
          onClick={handleUpload}
          loading={loading}
          disabled={!selectedFile}
          className="w-full"
        >
          {loading ? 'Đang huấn luyện...' : 'Tải lên & Huấn luyện'}
        </Button>

        {/* Success result */}
        {metrics && (
          <div className={`p-4 rounded-xl animate-fade-in ${
            dark ? 'bg-emerald-900/50' : 'bg-emerald-50'
          }`}>
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <CheckCircle size={18} />
              <span className="font-medium">Huấn luyện thành công!</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className={dark ? 'text-slate-400' : 'text-slate-500'}>MAE: </span>
                <strong>{metrics.MAE?.toFixed(2)}</strong>
              </div>
              <div>
                <span className={dark ? 'text-slate-400' : 'text-slate-500'}>RMSE: </span>
                <strong>{metrics.RMSE?.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/30 animate-fade-in">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}

        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          CSV tối thiểu: cột <strong>date, product, qty</strong>
          <br />
          Tùy chọn: price, promo, weather, holiday
        </p>
      </div>
    </Card>
  )
}