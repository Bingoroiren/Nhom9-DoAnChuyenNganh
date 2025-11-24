import { useState } from 'react'
import { Sparkles, TrendingUp } from 'lucide-react'
import { Card, Button, Input } from '@components/ui'
import { predict } from '@services/api'
import useApi from '@hooks/useApi'

const initialForm = {
  date: '',
  product: '',
  price: '',
  promo: '0',
  weather: '',
  holiday: '0',
}

export default function PredictSection({ dark }) {
  const [form, setForm] = useState(initialForm)
  const { execute, data, loading, error } = useApi(predict)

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
    
    try {
      await execute(form)
    } catch (err) {
      // Error handled by useApi
    }
  }

  return (
    <Card title="Dự đoán nhanh" icon={<Sparkles size={20} />} dark={dark}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          dark={dark}
          required
        />
        
        <Input
          name="product"
          placeholder="Tên đồ uống (VD: Trà sữa)"
          value={form.product}
          onChange={handleChange}
          dark={dark}
          required
        />
        
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            name="price"
            placeholder="Giá (VNĐ)"
            value={form.price}
            onChange={handleChange}
            dark={dark}
          />
          <Input
            type="number"
            name="promo"
            placeholder="Promo (0/1)"
            value={form.promo}
            onChange={handleChange}
            dark={dark}
            min="0"
            max="1"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <Input
            name="weather"
            placeholder="Thời tiết"
            value={form.weather}
            onChange={handleChange}
            dark={dark}
          />
          <Input
            type="number"
            name="holiday"
            placeholder="Lễ (0/1)"
            value={form.holiday}
            onChange={handleChange}
            dark={dark}
            min="0"
            max="1"
          />
        </div>

        <Button
          type="submit"
          variant="info"
          loading={loading}
          className="w-full"
        >
          Dự đoán
        </Button>
      </form>

      {/* Prediction result */}
      {data?.prediction !== undefined && (
        <div className={`mt-4 p-4 rounded-xl text-center animate-fade-in ${
          dark ? 'bg-indigo-900/50' : 'bg-indigo-50'
        }`}>
          <div className="flex items-center justify-center gap-2 text-indigo-600 mb-1">
            <TrendingUp size={20} />
            <span className="font-medium">Kết quả dự đoán</span>
          </div>
          <div className="text-3xl font-bold">
            {data.prediction.toFixed(1)}
            <span className="text-lg font-normal ml-1">ly</span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 text-sm">
          {error}
        </div>
      )}
    </Card>
  )
}