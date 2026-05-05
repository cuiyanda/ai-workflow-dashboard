import React, { useState } from 'react'
import type { PhaseConfig, FormField } from '../types'
import { X, Zap } from 'lucide-react'

interface Props {
  config: PhaseConfig
  onSubmit: (formData: Record<string, unknown>) => void
  onClose: () => void
}

function FieldInput({ field, value, onChange }: {
  field: FormField
  value: unknown
  onChange: (val: unknown) => void
}) {
  if (field.type === 'textarea') {
    return (
      <textarea
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
        rows={field.rows ?? 4}
        placeholder={field.placeholder}
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  }

  if (field.type === 'input') {
    return (
      <input
        type="text"
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
        placeholder={field.placeholder}
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  }

  if (field.type === 'number') {
    return (
      <input
        type="number"
        className="w-32 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-blue-500"
        placeholder={field.placeholder}
        min={field.min}
        max={field.max}
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  }

  if (field.type === 'radio') {
    return (
      <div className="space-y-2">
        {field.options?.map((opt) => (
          <label key={opt} className="flex items-start gap-2.5 cursor-pointer group">
            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
              value === opt ? 'border-blue-500 bg-blue-500' : 'border-gray-600 group-hover:border-gray-400'
            }`}>
              {value === opt && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <input
              type="radio"
              className="sr-only"
              name={field.id}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
            />
            <span className="text-sm text-gray-300">{opt}</span>
          </label>
        ))}
      </div>
    )
  }

  if (field.type === 'checkboxes') {
    const selected = (value as string[]) ?? []
    const toggle = (opt: string) => {
      const next = selected.includes(opt)
        ? selected.filter((s) => s !== opt)
        : [...selected, opt]
      onChange(next)
    }
    return (
      <div className="space-y-2">
        {field.options?.map((opt) => (
          <label key={opt} className="flex items-start gap-2.5 cursor-pointer group">
            <div
              className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                selected.includes(opt) ? 'border-blue-500 bg-blue-500' : 'border-gray-600 group-hover:border-gray-400'
              }`}
              onClick={() => toggle(opt)}
            >
              {selected.includes(opt) && (
                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 12 12">
                  <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <span className="text-sm text-gray-300">{opt}</span>
          </label>
        ))}
      </div>
    )
  }

  return null
}

export default function PhaseForm({ config, onSubmit, onClose }: Props) {
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (id: string, val: unknown) => {
    setValues((v) => ({ ...v, [id]: val }))
    setErrors((e) => { const n = { ...e }; delete n[id]; return n })
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    for (const f of config.form_fields) {
      if (!f.required) continue
      const v = values[f.id]
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) {
        errs[f.id] = '此项为必填'
      }
    }
    return errs
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSubmit(values)
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-white">
              阶段 {config.order}：{config.name}
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">{config.description}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5 scrollbar-thin">
          {config.form_fields.map((field) => (
            <div key={field.id}>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {field.label}
                {field.required && <span className="text-red-400 ml-1">*</span>}
              </label>
              <FieldInput field={field} value={values[field.id]} onChange={(v) => set(field.id, v)} />
              {errors[field.id] && (
                <p className="mt-1 text-xs text-red-400">{errors[field.id]}</p>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Zap size={15} />
            开始生成
          </button>
        </div>
      </div>
    </div>
  )
}
