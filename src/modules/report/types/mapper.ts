import type { ReportGenerateRequest } from '@/modules/report/types/api'
import { REPORT_SECTIONS } from '@/modules/report/types/constants'
import type { ReportSectionKey } from '@/modules/report/types/report'
import type { ReportForm } from '@/modules/report/utils/reportValidation'

/** Build the generate request from a validated form */
export const mapToReportGenerateRequest = (form: ReportForm): ReportGenerateRequest => {
  /** Checked sections, kept in report order */
  const sections: ReportSectionKey[] = []
  for (const section of REPORT_SECTIONS) {
    if (form.sections[section.key]) {
      sections.push(section.key)
    }
  }

  /** An empty or blank name is sent as null */
  const reportName = form.reportName.trim()

  return {
    projectId: form.projectId,
    reportName: reportName === '' ? null : reportName,
    sections: sections,
    format: form.format,
    mapImage: form.mapImage,
  }
}
