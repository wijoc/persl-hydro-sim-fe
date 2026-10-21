export interface SettingFormData {
  profile: {
    fullName: string
    email: string
    institution: string
  }
}

export type settingPayload = Partial<SettingFormData['profile']>
