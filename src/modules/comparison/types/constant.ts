import { METHOD_COLORS, type Methods } from '@/core/types/constant'
import type {
  ComparisonTypeOption,
  ProjectComparisonModeOption,
} from '@/modules/comparison/types/comparison'

export const COMPARISON_TYPE_OPTIONS: ComparisonTypeOption[] = [
  {
    value: 'method',
    title: 'Method Comparison',
    badge: 'Single Project',
    icon: 'polar-chart',
    description:
      'Benchmark simulation models (FJ Mock vs NRECA) side-by-side within a single project to compare Regression Metric (NSE, RMSE, and R-square), PBIAS and monthly flow accuracy.',
    enabled: true,
  },
  {
    value: 'project',
    title: 'Project Comparison',
    badge: 'Cross-Project',
    icon: 'compare',
    description:
      'Cross-evaluate outputs between two distinct simulation projects in the same Water Basin base.',
    enabled: true,
  },
  {
    value: 'calibration',
    title: 'Project vs Calibration',
    badge: 'Self-Calibration',
    icon: 'scan',
    description:
      'Compare uncalibrated initial baseline simulation against calibrated parameter runs for the same project and the same dataset to evaluate accuracy gains.',
    // Disabled until the backend supports calibration comparison
    enabled: false,
  },
]

export const PROJECT_COMPARISON_MODES: ProjectComparisonModeOption[] = [
  {
    value: 'both',
    label: 'Both Methods',
    title: 'Dual-Method Cross-Project Benchmark (FJ Mock & NRECA)',
    pairs: [
      { p1: 'fj-mock', p2: 'fj-mock' },
      { p1: 'nreca', p2: 'nreca' },
    ],
  },
  {
    value: 'same-fjmock',
    label: 'FJ Mock vs FJ Mock',
    title: 'FJ Mock Discharge: Project 1 vs Project 2',
    pairs: [{ p1: 'fj-mock', p2: 'fj-mock' }],
  },
  {
    value: 'same-nreca',
    label: 'NRECA vs NRECA',
    title: 'NRECA Discharge: Project 1 vs Project 2',
    pairs: [{ p1: 'nreca', p2: 'nreca' }],
  },
  {
    value: 'cross-p1nreca-p2fjmock',
    label: 'P1 NRECA vs P2 FJ Mock',
    title: 'Cross-Algorithm: Project 1 (NRECA) vs Project 2 (FJ Mock)',
    pairs: [{ p1: 'nreca', p2: 'fj-mock' }],
  },
  {
    value: 'cross-p1fjmock-p2nreca',
    label: 'P1 FJ Mock vs P2 NRECA',
    title: 'Cross-Algorithm: Project 1 (FJ Mock) vs Project 2 (NRECA)',
    pairs: [{ p1: 'fj-mock', p2: 'nreca' }],
  },
]

/** A mode is available when P1 and P2 both have every method its pairs need */
export const getAvailableComparisonModes = (
  project1Methods: Methods[],
  project2Methods: Methods[],
): ProjectComparisonModeOption[] =>
  PROJECT_COMPARISON_MODES.filter((mode) =>
    mode.pairs.every(
      (pair) => project1Methods.includes(pair.p1) && project2Methods.includes(pair.p2),
    ),
  )

/** Chart colors per project, so P1 and P2 stay distinguishable when both use the same method */
export const PROJECT_SERIES_COLORS: Record<'p1' | 'p2', Record<Methods, string>> = {
  p1: METHOD_COLORS,
  p2: { 'fj-mock': '#10b981', nreca: '#6366f1' },
}

export const OBSERVED_SERIES_COLOR = '#0f172a'
