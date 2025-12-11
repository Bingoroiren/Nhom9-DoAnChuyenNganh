import { useState, useEffect } from 'react'
import { Database, Trash2, BarChart3, RefreshCw, Eye, X } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import useApi from '../../hooks/useApi'
import * as api from '../../services/api'

export default function ModelSection({ dark }) {
  const [selectedModel, setSelectedModel] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null)
  const [compareIds, setCompareIds] = useState([])
  
  const modelsApi = useApi(api.listAllModels)
  const deleteApi = useApi(api.deleteModel)
  const infoApi = useApi(api.getModelInfo)
  const summaryApi = useApi(api.getModelSummary)
  const compareApi = useApi(api.compareModels)

  useEffect(() => {
    loadModels()
  }, [])

  const loadModels = () => {
    modelsApi.execute()
  }

  const handleViewDetails = async (modelId) => {
    setSelectedModel(modelId)
    await infoApi.execute(modelId)
    await summaryApi.execute(modelId)
  }

  const handleDelete = async (modelId) => {
    try {
      await deleteApi.execute(modelId)
      setShowDeleteConfirm(null)
      loadModels()
      if (selectedModel === modelId) {
        setSelectedModel(null)
      }
    } catch (err) {
      console.error('Delete error:', err)
    }
  }

  const handleCompare = async () => {
    if (compareIds.length < 2) {
      alert('Vui lòng chọn ít nhất 2 models để so sánh')
      return
    }
    await compareApi.execute(compareIds.join(','))
  }

  const toggleCompare = (modelId) => {
    setCompareIds(prev => 
      prev.includes(modelId)
        ? prev.filter(id => id !== modelId)
        : [...prev, modelId]
    )
  }

  return (
    <div className="space-y-4">
      <Card title="Quản lý Models" icon={<Database size={20} />} dark={dark}>
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm">
            <span className={dark ? 'text-slate-400' : 'text-slate-600'}>
              Tổng số models: 
            </span>
            <strong className="ml-1">{modelsApi.data?.total_models || 0}</strong>
          </div>
          <div className="flex gap-2">
            {compareIds.length > 0 && (
              <Button
                size="sm"
                variant="info"
                onClick={handleCompare}
                disabled={compareIds.length < 2}
              >
                <BarChart3 size={16} />
                So sánh ({compareIds.length})
              </Button>
            )}
            <Button
              size="sm"
              onClick={loadModels}
              loading={modelsApi.loading}
            >
              <RefreshCw size={16} />
            </Button>
          </div>
        </div>

        {/* Models List */}
        {modelsApi.loading ? (
          <div className="text-center py-8 text-sm opacity-75">
            Đang tải...
          </div>
        ) : modelsApi.data?.models?.length > 0 ? (
          <div className="space-y-2">
            {modelsApi.data.models.map((model, idx) => (
              <div
                key={model.model_id}
                className={`p-3 rounded-xl border transition-colors ${
                  dark
                    ? 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                } ${compareIds.includes(model.model_id) ? 'ring-2 ring-indigo-500' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Model Info */}
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="checkbox"
                        checked={compareIds.includes(model.model_id)}
                        onChange={() => toggleCompare(model.model_id)}
                        className="rounded"
                      />
                      <div className="font-medium text-sm truncate">
                        {idx === 0 && '🏆 '}
                        {model.model_id}
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="opacity-75">R²: </span>
                        <strong>{model.R2?.toFixed(3) || 'N/A'}</strong>
                      </div>
                      <div>
                        <span className="opacity-75">MAPE: </span>
                        <strong>{model.MAPE?.toFixed(2)}%</strong>
                      </div>
                      <div>
                        <span className="opacity-75">Size: </span>
                        <strong>{model.size_mb?.toFixed(1)} MB</strong>
                      </div>
                    </div>

                    {model.samples_trained && (
                      <div className="text-xs opacity-75 mt-1">
                        {model.samples_trained} samples • {model.features} features
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleViewDetails(model.model_id)}
                      className={`p-2 rounded-lg transition-colors ${
                        dark
                          ? 'hover:bg-slate-600 text-slate-300'
                          : 'hover:bg-slate-100 text-slate-600'
                      }`}
                      title="Xem chi tiết"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(model.model_id)}
                      className="p-2 rounded-lg transition-colors text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
                      title="Xóa model"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-sm opacity-75">
            Chưa có model nào. Hãy huấn luyện model đầu tiên!
          </div>
        )}

        {modelsApi.error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 text-sm">
            {modelsApi.error}
          </div>
        )}
      </Card>

      {/* Model Details Modal */}
      {selectedModel && (infoApi.data || summaryApi.data) && (
        <Card dark={dark} className="relative">
          <button
            onClick={() => setSelectedModel(null)}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <X size={20} />
          </button>

          <h3 className="text-lg font-semibold mb-4">Chi tiết Model</h3>

          {summaryApi.data && (
            <div className="space-y-4">
              {/* Quality Badge */}
              <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                summaryApi.data.quality_rating === 'Excellent' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400' :
                summaryApi.data.quality_rating === 'Good' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400' :
                summaryApi.data.quality_rating === 'Fair' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400' :
                'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400'
              }`}>
                {summaryApi.data.quality_rating}
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className="text-xs opacity-75 mb-1">Accuracy</div>
                  <div className="text-lg font-bold">{summaryApi.data.summary.accuracy}</div>
                </div>
                <div className={`p-3 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className="text-xs opacity-75 mb-1">Typical Error</div>
                  <div className="text-lg font-bold">{summaryApi.data.summary.typical_error}</div>
                </div>
                <div className={`p-3 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className="text-xs opacity-75 mb-1">Variance Explained</div>
                  <div className="text-lg font-bold">{summaryApi.data.summary.variance_explained}</div>
                </div>
                <div className={`p-3 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className="text-xs opacity-75 mb-1">Training Samples</div>
                  <div className="text-lg font-bold">{summaryApi.data.summary.training_samples}</div>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <div className="text-sm font-medium mb-2">Recommendations:</div>
                <div className="space-y-1">
                  {summaryApi.data.recommendations.map((rec, idx) => (
                    <div key={idx} className="text-sm opacity-90">
                      {rec}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {infoApi.data && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="text-xs space-y-2">
                <div>
                  <strong>Model ID:</strong> {selectedModel}
                </div>
                <div>
                  <strong>Size:</strong> {infoApi.data.model_size_mb} MB
                </div>
                <div>
                  <strong>Features:</strong> {infoApi.data.features?.total_features} features
                </div>
                {infoApi.data.training_info?.overfit_status && (
                  <div>
                    <strong>Overfit Check:</strong> {infoApi.data.training_info.overfit_status}
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Compare Results */}
      {compareApi.data && (
        <Card title="Kết quả so sánh" icon={<BarChart3 size={20} />} dark={dark}>
          <div className="mb-3 text-sm">
            <span className="opacity-75">Model tốt nhất: </span>
            <strong className="text-emerald-600">{compareApi.data.best_model}</strong>
            <span className="ml-2 opacity-75">
              (R² = {compareApi.data.best_R2?.toFixed(3)})
            </span>
          </div>

          <div className="space-y-2">
            {compareApi.data.comparisons.map((comp) => (
              <div
                key={comp.model_id}
                className={`p-3 rounded-xl ${
                  comp.model_id === compareApi.data.best_model
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 border-2 border-emerald-500'
                    : dark ? 'bg-slate-700/50' : 'bg-slate-50'
                }`}
              >
                <div className="font-medium text-sm mb-2">
                  {comp.model_id === compareApi.data.best_model && '🏆 '}
                  {comp.model_id}
                </div>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="opacity-75">R²: </span>
                    <strong>{comp.metrics.R2?.toFixed(3)}</strong>
                  </div>
                  <div>
                    <span className="opacity-75">MAE: </span>
                    <strong>{comp.metrics.MAE?.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="opacity-75">RMSE: </span>
                    <strong>{comp.metrics.RMSE?.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="opacity-75">MAPE: </span>
                    <strong>{comp.metrics.MAPE?.toFixed(1)}%</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`max-w-md w-full rounded-2xl p-6 ${
            dark ? 'bg-slate-800' : 'bg-white'
          }`}>
            <h3 className="text-lg font-semibold mb-3">Xác nhận xóa</h3>
            <p className="text-sm opacity-75 mb-4">
              Bạn có chắc chắn muốn xóa model <strong>{showDeleteConfirm}</strong>?
              Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => setShowDeleteConfirm(null)}
                disabled={deleteApi.loading}
              >
                Hủy
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(showDeleteConfirm)}
                loading={deleteApi.loading}
                className="bg-red-600 hover:bg-red-500 text-white"
              >
                Xóa
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}