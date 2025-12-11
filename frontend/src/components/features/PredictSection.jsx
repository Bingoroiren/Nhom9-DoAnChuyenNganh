import { useState, useEffect } from 'react'
import { Sparkles, TrendingUp, AlertCircle, Loader } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import useApi from '../../hooks/useApi'
import * as api from '../../services/api'

export default function PredictSection({ dark, defaultModelId }) {
  const [form, setForm] = useState({
    model_id: '',
    date: new Date().toISOString().split('T')[0],
    product: '',
    price: '0',
    promo: '0',
    weather: 'Nắng',
    holiday: '0',
  })

  const modelsApi = useApi(api.listAllModels)
  const statusApi = useApi(api.getModelStatus)
  const predictApi = useApi(api.predict)

  // Load available models
  useEffect(() => {
    modelsApi.execute()
  }, [])

  // Set default model
  useEffect(() => {
    if (defaultModelId) {
      setForm(prev => ({ ...prev, model_id: defaultModelId }))
    } else if (modelsApi.data?.models?.length > 0) {
      setForm(prev => ({ ...prev, model_id: modelsApi.data.models[0].model_id }))
    }
  }, [defaultModelId, modelsApi.data])

  // Check model status when model changes
  useEffect(() => {
    if (form.model_id) {
      statusApi.execute(form.model_id)
    }
  }, [form.model_id])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!form.date || !form.product) {
      alert('Vui lòng nhập ngày và tên sản phẩm!')
      return
    }

    if (statusApi.data?.status !== 'ready') {
      alert('Model chưa được huấn luyện! Vui lòng huấn luyện model trước.')
      return
    }

    try {
      await predictApi.execute({
        model_id: form.model_id,
        date: form.date,
        product: form.product,
        price: parseFloat(form.price) || 0,
        promo: parseInt(form.promo) || 0,
        weather: form.weather || 'Nắng',
        holiday: parseInt(form.holiday) || 0,
      })
    } catch (err) {
      console.error('Prediction error:', err)
    }
  }

  const isReady = statusApi.data?.status === 'ready'

  return (
    <Card title="Dự đoán nhanh" icon={<Sparkles size={20} />} dark={dark}>
      {/* Model Status Banner */}
      {statusApi.data && (
        <div className={`mb-4 p-3 rounded-xl flex items-center gap-2 text-sm ${
          isReady
            ? (dark ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-50 text-emerald-700')
            : (dark ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-50 text-amber-700')
        }`}>
          <div className={`w-2 h-2 rounded-full ${isReady ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span>
            {isReady
              ? `Model sẵn sàng • R²: ${statusApi.data.quick_metrics?.R2?.toFixed(3) || 'N/A'}`
              : 'Model chưa được huấn luyện'}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Model Selection */}
        <div>
          <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
            Chọn Model
          </label>
          {modelsApi.loading ? (
            <div className="flex items-center gap-2 text-sm p-3">
              <Loader size={16} className="animate-spin" />
              <span>Đang tải models...</span>
            </div>
          ) : (
            <select
              name="model_id"
              value={form.model_id}
              onChange={handleChange}
              className={`w-full rounded-xl border p-3 transition-colors ${
                dark
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-slate-200'
              }`}
              required
            >
              {modelsApi.data?.models?.length > 0 ? (
                modelsApi.data.models.map(model => (
                  <option key={model.model_id} value={model.model_id}>
                    {model.model_id} (R²: {model.R2?.toFixed(3) || 'N/A'})
                  </option>
                ))
              ) : (
                <option value="">Chưa có model nào</option>
              )}
            </select>
          )}
        </div>

        {/* Date */}
        <div>
          <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
            Ngày dự đoán
          </label>
          <Input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            dark={dark}
            required
          />
        </div>

        {/* Product */}
        <div>
          <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
            Tên sản phẩm
          </label>
          <Input
            name="product"
            placeholder="VD: Trà sữa trân châu"
            value={form.product}
            onChange={handleChange}
            dark={dark}
            required
          />
        </div>

        {/* Price & Promo */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
              Giá (VNĐ)
            </label>
            <Input
              type="number"
              name="price"
              placeholder="0"
              value={form.price}
              onChange={handleChange}
              dark={dark}
              min="0"
            />
          </div>
          <div>
            <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
              Khuyến mãi
            </label>
            <select
              name="promo"
              value={form.promo}
              onChange={handleChange}
              className={`w-full rounded-xl border p-3 transition-colors ${
                dark
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-slate-200'
              }`}
            >
              <option value="0">Không</option>
              <option value="1">Có</option>
            </select>
          </div>
        </div>

        {/* Weather & Holiday */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
              Thời tiết
            </label>
            <select
              name="weather"
              value={form.weather}
              onChange={handleChange}
              className={`w-full rounded-xl border p-3 transition-colors ${
                dark
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-slate-200'
              }`}
            >
              <option value="Nắng">☀️ Nắng</option>
              <option value="Mưa">🌧️ Mưa</option>
              <option value="Âm u">☁️ Âm u</option>
            </select>
          </div>
          <div>
            <label className={`block text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
              Ngày lễ
            </label>
            <select
              name="holiday"
              value={form.holiday}
              onChange={handleChange}
              className={`w-full rounded-xl border p-3 transition-colors ${
                dark
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-slate-200'
              }`}
            >
              <option value="0">Ngày thường</option>
              <option value="1">Ngày lễ</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="info"
          loading={predictApi.loading}
          disabled={!isReady || predictApi.loading}
          className="w-full"
        >
          {predictApi.loading ? 'Đang dự đoán...' : 'Dự đoán'}
        </Button>
      </form>

      {/* Prediction Result */}
      {predictApi.data && (
        <div className={`mt-4 p-4 rounded-xl ${
          dark ? 'bg-indigo-900/50' : 'bg-indigo-50'
        }`}>
          <div className="flex items-center justify-center gap-2 text-indigo-600 mb-3">
            <TrendingUp size={20} />
            <span className="font-medium">Kết quả dự đoán</span>
          </div>

          <div className="text-center mb-4">
            <div className="text-4xl font-bold text-indigo-600">
              {predictApi.data.prediction.toFixed(1)}
              <span className="text-lg font-normal ml-1">ly</span>
            </div>
          </div>

          <div className={`text-xs space-y-1.5 pt-3 border-t ${
            dark ? 'border-slate-700' : 'border-indigo-200'
          }`}>
            <div className="flex justify-between">
              <span className={dark ? 'text-slate-400' : 'text-slate-600'}>Sản phẩm:</span>
              <strong>{predictApi.data.input.product}</strong>
            </div>
            <div className="flex justify-between">
              <span className={dark ? 'text-slate-400' : 'text-slate-600'}>Ngày:</span>
              <strong>{predictApi.data.input.date}</strong>
            </div>
            <div className="flex justify-between">
              <span className={dark ? 'text-slate-400' : 'text-slate-600'}>Thời tiết:</span>
              <strong>{predictApi.data.input.weather}</strong>
            </div>
            {predictApi.data.input.price > 0 && (
              <div className="flex justify-between">
                <span className={dark ? 'text-slate-400' : 'text-slate-600'}>Giá:</span>
                <strong>{predictApi.data.input.price.toLocaleString()} đ</strong>
              </div>
            )}
            {predictApi.data.input.promotion && (
              <div className="flex justify-between">
                <span className={dark ? 'text-slate-400' : 'text-slate-600'}>Khuyến mãi:</span>
                <strong className="text-emerald-600">Có</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error */}
      {predictApi.error && (
        <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{predictApi.error}</span>
          </div>
        </div>
      )}
    </Card>
  )
}