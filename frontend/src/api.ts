import type { PhaseConfig, DeliverablesData, ProjectState } from './types'

const BASE = '/api'

export async function getProject(path: string): Promise<{
  initialized: boolean
  project?: ProjectState
  deliverables?: DeliverablesData
}> {
  const res = await fetch(`${BASE}/project?path=${encodeURIComponent(path)}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function initProject(body: {
  project_path: string
  name: string
  type: string
  backend: string
  database: string
}): Promise<{ success: boolean; project: ProjectState; deliverables: DeliverablesData }> {
  const res = await fetch(`${BASE}/project/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getPhaseConfigs(): Promise<PhaseConfig[]> {
  const res = await fetch(`${BASE}/phases`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function confirmPhase(phaseId: string, projectPath: string) {
  const res = await fetch(`${BASE}/phase/${phaseId}/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project_path: projectPath }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function addDeliverable(body: {
  project_path: string
  phase_id: string
  name: string
  description: string
  output_file: string
  required: boolean
}) {
  const res = await fetch(`${BASE}/deliverable/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

/** Execute a phase via SSE stream. Returns cleanup function. */
export function executePhase(
  phaseId: string,
  projectPath: string,
  formData: Record<string, unknown>,
  onChunk: (text: string) => void,
  onDone: (files: string[], nextPhase: string | null) => void,
  onError: (msg: string) => void,
): () => void {
  let cancelled = false

  fetch(`${BASE}/phase/${phaseId}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project_path: projectPath, form_data: formData }),
  }).then(async (res) => {
    if (!res.ok || !res.body) {
      onError(`HTTP ${res.status}`)
      return
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (!cancelled) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const parts = buffer.split('\n\n')
      buffer = parts.pop() ?? ''
      for (const part of parts) {
        const line = part.replace(/^data: /, '').trim()
        if (!line) continue
        try {
          const event = JSON.parse(line)
          if (event.type === 'text') onChunk(event.content)
          else if (event.type === 'done') onDone(event.files, event.next_phase)
          else if (event.type === 'error') onError(event.message)
        } catch {
          // ignore parse errors
        }
      }
    }
  }).catch((e) => onError(String(e)))

  return () => { cancelled = true }
}

/** Generate a single deliverable via SSE stream. */
export function generateDeliverable(
  projectPath: string,
  deliverableId: string,
  onChunk: (text: string) => void,
  onDone: (files: string[]) => void,
  onError: (msg: string) => void,
): () => void {
  let cancelled = false
  const url = `${BASE}/deliverable/generate?project_path=${encodeURIComponent(projectPath)}&deliverable_id=${encodeURIComponent(deliverableId)}`

  fetch(url).then(async (res) => {
    if (!res.ok || !res.body) { onError(`HTTP ${res.status}`); return }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    while (!cancelled) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const parts = buffer.split('\n\n')
      buffer = parts.pop() ?? ''
      for (const part of parts) {
        const line = part.replace(/^data: /, '').trim()
        if (!line) continue
        try {
          const event = JSON.parse(line)
          if (event.type === 'text') onChunk(event.content)
          else if (event.type === 'done') onDone(event.files)
          else if (event.type === 'error') onError(event.message)
        } catch { /* ignore */ }
      }
    }
  }).catch((e) => onError(String(e)))

  return () => { cancelled = true }
}
