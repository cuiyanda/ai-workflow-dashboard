export type PhaseStatus = 'pending' | 'in_progress' | 'completed'

export interface Deliverable {
  id: string
  name: string
  description: string
  output_file: string
  status: 'pending' | 'completed'
  required: boolean
  added_at?: string
  completed_at?: string
  source?: string
}

export interface Phase {
  id: string
  name: string
  order: number
  status: PhaseStatus
  deliverables: Deliverable[]
}

export interface TechStack {
  mobile: string
  backend: string
  database: string
  deployment: string
}

export interface ProjectState {
  name: string
  type: string
  current_phase: string
  tech_stack: TechStack
  phases: Record<string, PhaseStatus>
  created_at: string
  updated_at: string
}

export interface DeliverablesData {
  project_type: string
  phases: Array<{
    id: string
    name: string
    order: number
    status: PhaseStatus
    deliverables: Deliverable[]
  }>
}

export interface FormField {
  id: string
  label: string
  type: 'input' | 'textarea' | 'radio' | 'checkboxes' | 'number'
  placeholder?: string
  options?: string[]
  required: boolean
  rows?: number
  min?: number
  max?: number
}

export interface PhaseConfig {
  id: string
  name: string
  order: number
  description: string
  form_fields: FormField[]
}

export type StreamEvent =
  | { type: 'text'; content: string }
  | { type: 'done'; files: string[]; next_phase: string | null }
  | { type: 'error'; message: string }
