import React, { useState } from 'react'
import { X, Plus } from 'lucide-react'

const PHASES = [
  { id: 'requirements', name: '需求分析' },
  { id: 'architecture', name: '架构设计' },
  { id: 'development', name: '开发实现' },
  { id: 'testing', name: '测试验证' },
  { id: 'deployment', name: '部署交付' },
]

interface Props {
  onSubmit: (data: { phase_id: string; name: string; description: string; output_file: string; required: boolean }) => void
  onClose: () => void
}

export default function AddDeliverableForm({ onSubmit, onClose }: Props) {
  const [phase, setPhase] = useState('')
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [file, setFile] = useState('')
  const [required, setRequired] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!phase) e.phase = '请选择阶段'
    if (!name.trim()) e.name = '请输入名称'
    if (!desc.trim()) e.desc = '请输入描述'
    if (!file.trim()) e.file = '请输入输出路径'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onSubmit({ phase_id: phase, name: name.trim(), description: desc.trim(), output_file: file.trim(), required })
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-base font-semibold text-white">追加交付物</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">所属阶段 <span className="text-red-400">*</span></label>
            <select
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-blue-500"
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
            >
              <option value="">请选择...</option>
              {PHASES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {errors.phase && <p className="mt-1 text-xs text-red-400">{errors.phase}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">交付物名称 <span className="text-red-400">*</span></label>
            <input className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="如：用户操作手册" value={name} onChange={(e) => setName(e.target.value)} />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">内容描述 <span className="text-red-400">*</span></label>
            <textarea className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none" rows={3} placeholder="描述这个交付物的内容和要求" value={desc} onChange={(e) => setDesc(e.target.value)} />
            {errors.desc && <p className="mt-1 text-xs text-red-400">{errors.desc}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">输出路径 <span className="text-red-400">*</span></label>
            <input className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="docs/requirements/user-manual.md" value={file} onChange={(e) => setFile(e.target.value)} />
            {errors.file && <p className="mt-1 text-xs text-red-400">{errors.file}</p>}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${required ? 'border-blue-500 bg-blue-500' : 'border-gray-600'}`} onClick={() => setRequired(!required)}>
              {required && <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 12 12"><path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </div>
            <span className="text-sm text-gray-300">必须交付</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-800">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">取消</button>
          <button onClick={handleSubmit} className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={15} />确认添加
          </button>
        </div>
      </div>
    </div>
  )
}
