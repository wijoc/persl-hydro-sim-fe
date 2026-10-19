import type { Methods } from '@/core/types/constant'
import type { IconName } from '@/core/icons'
import type { ProjectDetailSimulation } from '@/modules/project/types/project'

export type ComparisonType = 'method' | 'project' | 'calibration'

export type ProjectComparisonMode =
  | 'both'
  | 'same-fjmock'
  | 'same-nreca'
  | 'cross-p1nreca-p2fjmock'
  | 'cross-p1fjmock-p2nreca'

export interface ComparisonTypeOption {
  value: ComparisonType
  title: string
  badge: string
  icon: IconName
  description: string
  /** Hidden from the type picker while false */
  enabled: boolean
}

/** One line of the project comparison: P1 discharge of one method vs P2 discharge of one method */
export interface MethodPair {
  p1: Methods
  p2: Methods
}

export interface ProjectComparisonModeOption {
  value: ProjectComparisonMode
  label: string
  title: string
  pairs: MethodPair[]
}

export interface ComparedSimulation extends ProjectDetailSimulation {
  projectUid: string
  calibrationUid: string | null
  /** Regression metrics from the backend, per method this simulation ran */
  metrics: Partial<Record<Methods, RegressionMetrics>>
}

/** Regression metrics of a simulated discharge series against observed discharge */
export interface RegressionMetrics {
  nse: number | null
  rmse: number | null
  pbias: number | null
  rSquare: number | null
}

export interface CalibrationMonthlyRow {
  month: string
  observed: number
  initial: number
  calibrated: number
  initialDiff: number
  calibratedDiff: number
  calibratedImprovement?: number
  errorReduction: number
  status: string
}
