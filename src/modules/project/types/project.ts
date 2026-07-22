export type ProjectStatus =
  | 'draft'
  | 'waiting_dataset'
  | 'ready'
  | 'running'
  | 'completed'
  | 'failed'
  | 'archived'

export interface ProjectOverview {
  uid: string
  name: string
  basin: {
    uid: string
    name: string
  }
  methods: string[]
  resolution: string
  status: string
  lastSimulationRun: string
}
