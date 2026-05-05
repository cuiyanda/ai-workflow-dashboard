import React, { useState, useEffect, useCallback } from 'react'
import { FolderOpen, RefreshCw, Plus, ChevronDown, ChevronRight, CheckCircle2, Circle, Clock, Zap, AlertCircle } from 'lucide-react'
import type { ProjectState, DeliverablesData, PhaseConfig, Deliverable } from './types'
import { getProject, initProject, getPhaseConfigs, confirmPhase, addDeliverable, executePhase, generateDeliverable } from './api'
import PhaseForm from './components/PhaseForm'
import StreamOutput from './components/StreamOutput'
import AddDeliverableForm from './components/AddDeliverableForm'

const PHASE_ORDER = ['requirements', 'architecture', 'development', 'testing', 'deployment']
const PHASE_LABELS: Record<string, string> = {
  requirements: '需求分析',
  architecture: '架构设计',
  development: '开发实现',
  testing: '测试验证',
  deployment: '部署交付',
}

// ---------------------------------------------------------------------------
// Setup screen
// ---------------------------------------------------------------------------

function SetupScreen({ onLoaded }: { onLoaded: (path: string) => void }) {
  const [path, setPath] = useState(localStorage.getItem('projectPath') ?? '')
  const [mode, setMode] = useState<'open' | 'new'>('open')
  const [name, setName] = useState('')
  const [backend, setBackend] = useState('Python FastAPI')
  const [database, setDatabase] = useState('MySQL')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleOpen = async () => {
    if (!path.trim()) { setError('请输入项目路径'); return }
    setLoading(true); setError('')
    try {
      const res = await getProject(path.trim())
      if (!res.initialized) { setError('该目录未初始化为 AI 工作流项目，请选择「新建项目」'); }
      else { localStorage.setItem('projectPath', path.trim()); onLoaded(path.trim()) }
    } catch (e) { setError(String(e)) }
    finally { setLoading(false) }
  }

  const handleCreate = async () => {
    if (!path.trim()) { setError('请输入项目路径'); return }
    if (!name.trim()) { setError('请输入项目名称'); return }
    setLoading(true); setError('')
    try {
      await initProject({ project_path: path.trim(), name: name.trim(), type: 'mobile-app', backend, database })
      localStorage.setItem('projectPath', path.trim())
      onLoaded(path.trim())
    } catch (e) { setError(String(e)) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 mb-4">
            <Zap size={26} className="text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">AI Workflow Dashboard</h1>
          <p className="text-gray-400 mt-2 text-sm">AI 驱动的软件开发全流程工作台</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
          <div className="flex gap-1 p-1 bg-gray-800 rounded-lg">
            {(['open', 'new'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-1.5 text-sm rounded-md transition-colors ${mode === m ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}>
                {m === 'open' ? '打开现有项目' : '新建项目'}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">项目目录路径</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
              placeholder="/Users/you/projects/my-app"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (mode === 'open' ? handleOpen() : handleCreate())}
            />
          </div>

          {mode === 'new' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">项目名称</label>
                <input className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="My Awesome App" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">后端</label>
                  <select className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-blue-500" value={backend} onChange={(e) => setBackend(e.target.value)}>
                    <option>Python FastAPI</option>
                    <option>Java Spring Boot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">数据库</label>
                  <select className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-blue-500" value={database} onChange={(e) => setDatabase(e.target.value)}>
                    <option>MySQL</option>
                    <option>PostgreSQL</option>
                    <option>MongoDB</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-950/50 border border-red-900 rounded-lg">
              <AlertCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          <button
            onClick={mode === 'open' ? handleOpen : handleCreate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {loading ? <RefreshCw size={15} className="animate-spin" /> : <FolderOpen size={15} />}
            {mode === 'open' ? '打开项目' : '创建项目'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Phase card
// ---------------------------------------------------------------------------

function PhaseCard({
  phaseId,
  status,
  deliverables,
  phaseConfig,
  isCurrent,
  onStart,
  onGenerateDeliverable,
}: {
  phaseId: string
  status: string
  deliverables: Deliverable[]
  phaseConfig?: PhaseConfig
  isCurrent: boolean
  onStart: () => void
  onGenerateDeliverable: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(isCurrent || status === 'completed')
  const completed = deliverables.filter((d) => d.status === 'completed').length
  const total = deliverables.length

  const statusColor = status === 'completed' ? 'text-green-400 border-green-500/30 bg-green-500/10'
    : isCurrent ? 'text-blue-400 border-blue-500/30 bg-blue-500/10'
    : 'text-gray-500 border-gray-700 bg-gray-800/30'

  const dot = status === 'completed' ? <CheckCircle2 size={16} className="text-green-400" />
    : isCurrent ? <Clock size={16} className="text-blue-400" />
    : <Circle size={16} className="text-gray-600" />

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${isCurrent ? 'border-blue-500/40' : 'border-gray-800'}`}>
      <button
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-800/30 transition-colors text-left"
        onClick={() => setExpanded(!expanded)}
      >
        {dot}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-200">{PHASE_LABELS[phaseId]}</span>
            {isCurrent && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">当前</span>}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{completed}/{total} 交付物</p>
        </div>
        {/* Progress bar */}
        <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: total ? `${(completed / total) * 100}%` : '0%' }} />
        </div>
        {expanded ? <ChevronDown size={16} className="text-gray-500 shrink-0" /> : <ChevronRight size={16} className="text-gray-500 shrink-0" />}
      </button>

      {expanded && (
        <div className="px-5 pb-4 border-t border-gray-800/50">
          {/* Deliverables list */}
          <div className="mt-3 space-y-1.5">
            {deliverables.map((d) => (
              <div key={d.id} className="flex items-start gap-2.5 py-1 group">
                {d.status === 'completed'
                  ? <CheckCircle2 size={14} className="text-green-400 mt-0.5 shrink-0" />
                  : <Circle size={14} className="text-gray-600 mt-0.5 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${d.status === 'completed' ? 'text-gray-400' : 'text-gray-300'}`}>{d.name}</span>
                    {!d.required && <span className="text-xs text-gray-600">可选</span>}
                    {d.source === 'user_added' && <span className="text-xs px-1.5 py-0.5 bg-purple-900/40 text-purple-400 rounded">追加</span>}
                  </div>
                  <p className="text-xs text-gray-600 font-mono mt-0.5">{d.output_file}</p>
                </div>
                {d.status === 'pending' && d.source === 'user_added' && (
                  <button onClick={() => onGenerateDeliverable(d.id)} className="opacity-0 group-hover:opacity-100 text-xs text-blue-400 hover:text-blue-300 shrink-0 transition-opacity">
                    生成
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Start button */}
          {(isCurrent || status === 'pending') && phaseConfig && (
            <button
              onClick={onStart}
              disabled={!isCurrent}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Zap size={14} />
              {status === 'pending' && !isCurrent ? '等待前序阶段完成' : `开始${PHASE_LABELS[phaseId]}`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Dashboard
// ---------------------------------------------------------------------------

function Dashboard({ projectPath, onSwitchProject }: { projectPath: string; onSwitchProject: () => void }) {
  const [project, setProject] = useState<ProjectState | null>(null)
  const [deliverables, setDeliverables] = useState<DeliverablesData | null>(null)
  const [phaseConfigs, setPhaseConfigs] = useState<PhaseConfig[]>([])
  const [loading, setLoading] = useState(true)

  // Modal state
  const [activeForm, setActiveForm] = useState<PhaseConfig | null>(null)
  const [streamState, setStreamState] = useState<{
    phaseName: string; output: string; files: string[]; streaming: boolean; error: string | null
    phaseId: string
  } | null>(null)
  const [showAddDeliverable, setShowAddDeliverable] = useState(false)
  const [generatingDeliverable, setGeneratingDeliverable] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [res, configs] = await Promise.all([getProject(projectPath), getPhaseConfigs()])
      if (res.project) setProject(res.project)
      if (res.deliverables) setDeliverables(res.deliverables)
      setPhaseConfigs(configs)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [projectPath])

  useEffect(() => { load() }, [load])

  const handleStartPhase = (config: PhaseConfig) => setActiveForm(config)

  const handleFormSubmit = (config: PhaseConfig, formData: Record<string, unknown>) => {
    setActiveForm(null)
    setStreamState({ phaseName: config.name, output: '', files: [], streaming: true, error: null, phaseId: config.id })

    executePhase(
      config.id, projectPath, formData,
      (chunk) => setStreamState((s) => s ? { ...s, output: s.output + chunk } : s),
      (files, _next) => setStreamState((s) => s ? { ...s, streaming: false, files } : s),
      (msg) => setStreamState((s) => s ? { ...s, streaming: false, error: msg } : s),
    )
  }

  const handleConfirmPhase = async () => {
    if (!streamState) return
    await load()
    setStreamState(null)
  }

  const handleAddDeliverable = async (data: Parameters<typeof addDeliverable>[0]) => {
    await addDeliverable(data)
    await load()
    setShowAddDeliverable(false)
  }

  const handleGenerateDeliverable = (deliverableId: string) => {
    setGeneratingDeliverable(deliverableId)
    let output = ''
    generateDeliverable(
      projectPath, deliverableId,
      (chunk) => { output += chunk },
      async (_files) => { await load(); setGeneratingDeliverable(null) },
      (err) => { console.error(err); setGeneratingDeliverable(null) },
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw size={24} className="text-blue-400 animate-spin" />
      </div>
    )
  }

  if (!project || !deliverables) return null

  const phases = project.phases
  const totalDeliverables = deliverables.phases.reduce((n, p) => n + p.deliverables.length, 0)
  const completedDeliverables = deliverables.phases.reduce((n, p) => n + p.deliverables.filter((d) => d.status === 'completed').length, 0)
  const progressPct = totalDeliverables ? Math.round((completedDeliverables / totalDeliverables) * 100) : 0

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap size={20} className="text-blue-400" />
            <span className="font-semibold text-white">{project.name}</span>
            <span className="text-xs text-gray-500 font-mono">{projectPath}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
              <RefreshCw size={16} />
            </button>
            <button onClick={onSwitchProject} className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
              <FolderOpen size={14} /> 切换项目
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Progress overview */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-medium text-gray-400">整体进度</h2>
              <p className="text-2xl font-bold text-white mt-0.5">{progressPct}%</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">{completedDeliverables} / {totalDeliverables} 交付物</p>
              <p className="text-xs text-gray-500 mt-1">当前阶段：{PHASE_LABELS[project.current_phase]}</p>
            </div>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
          </div>

          {/* Phase dots */}
          <div className="flex items-center justify-between mt-4">
            {PHASE_ORDER.map((id, i) => {
              const s = phases[id]
              return (
                <div key={id} className="flex flex-col items-center gap-1.5">
                  <div className={`w-3 h-3 rounded-full ${s === 'completed' ? 'bg-green-400' : id === project.current_phase ? 'bg-blue-400' : 'bg-gray-700'}`} />
                  <span className="text-xs text-gray-500">{PHASE_LABELS[id]}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Tech stack */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {Object.entries(project.tech_stack).map(([k, v]) => (
            <div key={k} className="bg-gray-900 border border-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-500 capitalize">{k}</p>
              <p className="text-xs text-gray-300 font-medium mt-1 leading-tight">{v}</p>
            </div>
          ))}
        </div>

        {/* Phase cards */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-400">开发阶段</h2>
            <button
              onClick={() => setShowAddDeliverable(true)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-blue-400 transition-colors"
            >
              <Plus size={13} /> 追加交付物
            </button>
          </div>

          {PHASE_ORDER.map((phaseId) => {
            const phaseData = deliverables.phases.find((p) => p.id === phaseId)
            const config = phaseConfigs.find((c) => c.id === phaseId)
            return (
              <PhaseCard
                key={phaseId}
                phaseId={phaseId}
                status={phases[phaseId]}
                deliverables={phaseData?.deliverables ?? []}
                phaseConfig={config}
                isCurrent={project.current_phase === phaseId}
                onStart={() => config && handleStartPhase(config)}
                onGenerateDeliverable={handleGenerateDeliverable}
              />
            )
          })}
        </div>
      </main>

      {/* Modals */}
      {activeForm && (
        <PhaseForm
          config={activeForm}
          onSubmit={(data) => handleFormSubmit(activeForm, data)}
          onClose={() => setActiveForm(null)}
        />
      )}

      {streamState && (
        <StreamOutput
          phaseName={streamState.phaseName}
          output={streamState.output}
          filesWritten={streamState.files}
          isStreaming={streamState.streaming}
          error={streamState.error}
          onConfirm={handleConfirmPhase}
          onClose={() => { if (!streamState.streaming) setStreamState(null) }}
        />
      )}

      {showAddDeliverable && (
        <AddDeliverableForm
          onSubmit={(data) => handleAddDeliverable({ ...data, project_path: projectPath })}
          onClose={() => setShowAddDeliverable(false)}
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Root App
// ---------------------------------------------------------------------------

export default function App() {
  const [projectPath, setProjectPath] = useState<string | null>(() => {
    const saved = localStorage.getItem('projectPath')
    return saved || null
  })

  return projectPath
    ? <Dashboard projectPath={projectPath} onSwitchProject={() => setProjectPath(null)} />
    : <SetupScreen onLoaded={setProjectPath} />
}
