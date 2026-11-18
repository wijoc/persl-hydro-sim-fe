/** Permission constant */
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

  userRead: 'user.read',
  userCreate: 'user.create',
  userEdit: 'user.edit',
  userDelete: 'user.delete',

  roleRead: 'role.read',
  roleCreate: 'role.create',
  roleEdit: 'role.edit',
  roleDelete: 'role.delete',

  masterDataEdit: 'master_data.edit',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
