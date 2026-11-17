/**
 * Permission names, the same as the backend catalog (app/core/permissions.py).
 * They only hide what the user can't do: the API checks every request again.
 */
export const PERMISSIONS = {
  basinRead: 'basin.read',
  basinCreate: 'basin.create',
  basinEdit: 'basin.edit',
  basinDelete: 'basin.delete',

  datasetRead: 'dataset.read',
  datasetCreate: 'dataset.create',
  datasetEdit: 'dataset.edit',
  datasetDelete: 'dataset.delete',

  projectRead: 'project.read',
  projectCreate: 'project.create',
  projectEdit: 'project.edit',
  projectDelete: 'project.delete',

  simulationRun: 'simulation.run',

  reportRead: 'report.read',
  reportCreate: 'report.create',
  reportDelete: 'report.delete',

  masterDataEdit: 'master_data.edit',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
