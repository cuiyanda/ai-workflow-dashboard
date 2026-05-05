import React, { useEffect, useRef } from 'react'
import { CheckCircle, AlertCircle, FileText, Loader2 } from 'lucide-react'

interface Props {
  phaseName: string
  output: string
  filesWritten: string[]
  isStreaming: boolean
  error: string | null
  onConfirm: () => void
  onClose: () => void
}

export default function StreamOutput({
  phaseName,
  output,
  filesWritten,
  isStreaming,
  error,
  onConfirm,
  onClose,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [output])

  const isDone = !isStreaming && !error

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-800">
          {isStreaming && <Loader2 size={18} className="text-blue-400 animate-spin shrink-0" />}
          {isDone && !error && <CheckCircle size={18} className="text-green-400 shrink-0" />}
          {error && <AlertCircle size={18} className="text-red-400 shrink-0" />}
          <div>
            <h2 className="text-base font-semibold text-white">
              {isStreaming ? `正在生成：${phaseName}` : error ? '生成出错' : `${phaseName} 完成`}
            </h2>
            {isStreaming && (
              <p className="text-xs text-gray-400 mt-0.5">AI 正在生成交付物，请稍候...</p>
            )}
          </div>
        </div>

        {/* Stream output */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-6 py-4 font-mono text-xs text-gray-300 bg-gray-950 scrollbar-thin"
          style={{ minHeight: '200px', maxHeight: '400px' }}
        >
          {output || <span className="text-gray-600">等待输出...</span>}
          {isStreaming && <span className="inline-block w-2 h-3 bg-blue-400 animate-pulse ml-0.5" />}
        </div>

        {/* Files written */}
        {filesWritten.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-800 bg-gray-900">
            <p className="text-xs text-gray-400 mb-2">已写入文件（{filesWritten.length} 个）：</p>
            <div className="space-y-1 max-h-32 overflow-y-auto scrollbar-thin">
              {filesWritten.map((f) => (
                <div key={f} className="flex items-center gap-2 text-xs text-green-400">
                  <FileText size={12} className="shrink-0" />
                  <span className="font-mono">{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="px-6 py-3 bg-red-950/50 border-t border-red-900">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Gate: confirm before proceeding */}
        {isDone && (
          <div className="px-6 py-4 border-t border-gray-800 bg-gray-900/50">
            <p className="text-sm text-gray-300 mb-3">
              请检查以上生成的文件，确认内容符合预期后继续。
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              >
                暂不确认
              </button>
              <button
                onClick={onConfirm}
                className="flex items-center gap-2 px-5 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <CheckCircle size={15} />
                确认，进入下一阶段
              </button>
            </div>
          </div>
        )}

        {/* Close when streaming or error */}
        {(isStreaming || error) && (
          <div className="px-6 py-3 border-t border-gray-800 flex justify-end">
            {!isStreaming && (
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              >
                关闭
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
