import { useState } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { Card, Button, Textarea } from '@components/ui'
import { sendChatMessage } from '@services/api'
import useApi from '@hooks/useApi'

export default function ChatSection({ dark }) {
  const [message, setMessage] = useState('')
  const [history, setHistory] = useState([])
  const { execute, loading } = useApi(sendChatMessage)

  const handleSend = async () => {
    if (!message.trim()) return
    
    const userMsg = message
    setMessage('')
    
    // Thêm tin nhắn user vào history
    setHistory(prev => [...prev, { role: 'user', content: userMsg }])
    
    try {
      const response = await execute(userMsg)
      // Thêm tin nhắn bot vào history
      setHistory(prev => [...prev, { role: 'bot', content: response.reply }])
    } catch (err) {
      setHistory(prev => [...prev, { 
        role: 'bot', 
        content: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại.' 
      }])
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <Card title="Trò chuyện tư vấn" icon={<MessageCircle size={20} />} dark={dark}>
      {/* Chat history */}
      <div className={`h-48 overflow-y-auto mb-3 p-3 rounded-xl space-y-2 ${
        dark ? 'bg-slate-700/50' : 'bg-slate-50'
      }`}>
        {history.length === 0 ? (
          <p className={`text-sm ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Hỏi về khuyến mãi, menu, tối ưu doanh số...
          </p>
        ) : (
          history.map((msg, idx) => (
            <div
              key={idx}
              className={`p-2 rounded-lg text-sm max-w-[85%] animate-fade-in ${
                msg.role === 'user'
                  ? `ml-auto ${dark ? 'bg-indigo-600' : 'bg-indigo-500'} text-white`
                  : `${dark ? 'bg-slate-600' : 'bg-white'} shadow-sm`
              }`}
            >
              {msg.content}
            </div>
          ))
        )}
        {loading && (
          <div className={`p-2 rounded-lg text-sm ${dark ? 'bg-slate-600' : 'bg-white'} shadow-sm`}>
            <span className="animate-pulse">Đang suy nghĩ...</span>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="flex gap-2">
        <Textarea
          dark={dark}
          rows={2}
          placeholder="Nhập câu hỏi..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
        <Button
          onClick={handleSend}
          disabled={!message.trim() || loading}
          loading={loading}
          className="self-end"
        >
          <Send size={18} />
        </Button>
      </div>

      <p className={`text-xs mt-2 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
        Powered by OpenAI GPT-4o
      </p>
    </Card>
  )
}