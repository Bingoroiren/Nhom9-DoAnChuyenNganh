import { useState } from 'react'

export default function useApi(apiFunc) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = async (...args) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await apiFunc(...args)
      setData(result)
      return result
    } catch (err) {
      const errorMsg = err.message || 'Đã xảy ra lỗi'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setData(null)
    setError(null)
    setLoading(false)
  }

  return {
    data,
    loading,
    error,
    execute,
    reset
  }
}