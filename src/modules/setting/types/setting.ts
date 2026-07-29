export interface SettingFormData {
  profile: {
    fullName: string
    email: string
    institution: string
  }
  basinDefaultValues: {
    infiltrationCoefficient: number
    runoffCoefficient: number
    soilMoistureCapacity: number
    baseflowFactor: number
    exposedSurfaceFactor: number
  }
  projectDefaultValues: {
    isScenarioProject: 'true' | 'false'
    projectResolution: 'biweekly' | 'monthly'
    projectMethod: 'fj_mock' | 'nreca' | 'all'
    initialSoilMoisture: number
    initialGroundwaterStorage: number
  }
  datasetDefaultValues: {
    inputResolution: 'daily' | 'biweekly' | 'monthly'
    etSource: 'manual' | 'penman-mod'
    normalizationMode: 'manual' | 'automatic'
  }
}

export interface settingPayload {
  profile?: {
    fullName: string
    email: string
    institution: string
  }
  basinDefaultValues?: {
    infiltrationCoefficient: number
    runoffCoefficient: number
    soilMoistureCapacity: number
    baseflowFactor: number
    exposedSurfaceFactor: number
  }
  projectDefaultValues?: {
    isScenarioProject: 'true' | 'false'
    projectResolution: 'biweekly' | 'monthly'
    projectMethod: 'fj_mock' | 'nreca' | 'all'
    initialSoilMoisture: number
    initialGroundwaterStorage: number
  }
  datasetDefaultValues?: {
    inputResolution: 'daily' | 'biweekly' | 'monthly'
    etSource: 'manual' | 'penman-mod'
    normalizationMode: 'manual' | 'automatic'
  }
}
