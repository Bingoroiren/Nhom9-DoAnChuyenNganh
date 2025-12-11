import { useState } from 'react'
import { Upload, CheckCircle, AlertCircle, FileText } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import useApi from '../../hooks/useApi'
import * as api from '../../services/api'

export default function TrainSection({ dark, onTrainComplete }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  
  const uploadApi = useApi(api.uploadFile)
  const trainApi = useApi(api.trainModel)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSelectedFile(file)
    trainApi.reset()

    // Preview file
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target.result
      const lines = text.split('\n').slice(0, 6) // First 5 rows + header
      setPreview(lines.join('\n'))
    }
    reader.readAsText(file)

    // Validate file
    try {
      await uploadApi.execute(file)
    } catch (err) {
      console.error('Validation error:', err)
    }
  }

  const handleTrain = async () => {
    if (!selectedFile) {
      alert('Vui lòng chọn file CSV trước!')
      return
    }

    try {
      const result = await trainApi.execute(selectedFile)
      
      // Notify parent component
      if (onTrainComplete && result.model_id) {
        onTrainComplete(result.model_id)
      }
      
      // Reset file after successful train
      setSelectedFile(null)
      setPreview(null)
    } catch (err) {
      console.error('Training error:', err)
    }
  }

  return (
    <Card title="Huấn luyện từ CSV" icon={<Upload size={20} />} dark={dark}>
      <div className="space-y-4">
        {/* File Input */}
        <div>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className={`w-full text-sm
                       file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0
                       file:font-medium file:cursor-pointer
                       hover:file:bg-slate-200 transition-colors
                       ${dark 
                         ? 'text-slate-300 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600' 
                         : 'file:bg-slate-100 file:text-slate-700'
                       }`}
          />
        </div>

        {/* File Info & Validation */}
        {selectedFile && (
          <div className={`p-3 rounded-xl text-sm ${
            uploadApi.error 
              ? 'bg-red-50 dark:bg-red-900/30 text-red-600' 
              : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600'
          }`}>
            <div className="flex items-start gap-2">
              <FileText size={16} className="mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="font-medium">{selectedFile.name}</div>
                <div className="text-xs opacity-75 mt-1">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </div>
                
                {uploadApi.data && (
                  <div className="mt-2 text-xs space-y-0.5">
                    <div>✓ {uploadApi.data.rows} dòng dữ liệu</div>
                    <div>✓ Cột: {uploadApi.data.columns?.join(', ')}</div>
                  </div>
                )}
                
                {uploadApi.error && (
                  <div className="mt-2 text-xs">
                    ✗ {uploadApi.error}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Preview Data */}
        {preview && !uploadApi.error && (
          <div className={`p-3 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <div className="text-xs font-medium mb-2 opacity-75">Preview:</div>
            <pre className="text-xs overflow-x-auto whitespace-pre">
              {preview}
            </pre>
          </div>
        )}

        {/* Train Button */}
        <Button
          variant="success"
          onClick={handleTrain}
          loading={trainApi.loading}
          disabled={!selectedFile || uploadApi.error || trainApi.loading}
          className="w-full"
        >
          {trainApi.loading ? 'Đang huấn luyện...' : 'Tải lên & Huấn luyện'}
        </Button>

        {/* Training Progress */}
        {trainApi.loading && (
          <div className={`p-3 rounded-xl ${dark ? 'bg-indigo-900/30' : 'bg-indigo-50'}`}>
            <div className="flex items-center gap-2 text-indigo-600">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-sm">Đang xử lý dữ liệu và huấn luyện model...</span>
            </div>
          </div>
        )}

        {/* Success Result */}
        {trainApi.data && (
          <div className={`p-4 rounded-xl ${dark ? 'bg-emerald-900/50' : 'bg-emerald-50'}`}>
            <div className="flex items-center gap-2 text-emerald-600 mb-3">
              <CheckCircle size={18} />
              <span className="font-medium">Huấn luyện thành công!</span>
            </div>

            <div className="text-xs mb-3 p-2 rounded bg-black/10">
              <strong>Model ID:</strong> {trainApi.data.model_id}
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm mb-3">
              <div>
                <span className={dark ? 'text-slate-400' : 'text-slate-600'}>R²: </span>
                <strong>{trainApi.data.metrics?.R2?.toFixed(3)}</strong>
              </div>
              <div>
                <span className={dark ? 'text-slate-400' : 'text-slate-600'}>MAPE: </span>
                <strong>{trainApi.data.metrics?.MAPE?.toFixed(2)}%</strong>
              </div>
              <div>
                <span className={dark ? 'text-slate-400' : 'text-slate-600'}>MAE: </span>
                <strong>{trainApi.data.metrics?.MAE?.toFixed(2)}</strong>
              </div>
              <div>
                <span className={dark ? 'text-slate-400' : 'text-slate-600'}>RMSE: </span>
                <strong>{trainApi.data.metrics?.RMSE?.toFixed(2)}</strong>
              </div>
            </div>

            {trainApi.data.data_info && (
              <div className={`text-xs pt-2 border-t ${dark ? 'border-slate-700' : 'border-emerald-200'}`}>
                <div>Tổng số dòng: {trainApi.data.data_info.total_rows}</div>
                {trainApi.data.data_info.products > 0 && (
                  <div>Số sản phẩm: {trainApi.data.data_info.products}</div>
                )}
                {trainApi.data.data_info.date_range && (
                  <div>
                    Từ {trainApi.data.data_info.date_range.start} đến {trainApi.data.data_info.date_range.end}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {trainApi.error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/30">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle size={18} />
              <span className="text-sm">{trainApi.error}</span>
            </div>
          </div>
        )}

        {/* Help Text */}
        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          <strong>CSV yêu cầu:</strong> date, product, qty
          <br />
          <strong>Tùy chọn:</strong> price, promo, weather, holiday
        </p>
      </div>
    </Card>
  )
}