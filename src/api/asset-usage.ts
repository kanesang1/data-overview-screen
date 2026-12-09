import { http } from './http'
import type { ApiResponse } from './dashboard'

export interface DatasetAssetUsageSummary {
  totalCount: number
  monthUsageCount: number
  activeCount: number
  topByUsage: Array<{
    id: string
    name: string
    usageCount: number
    updatedAt: string
    /** 应用场景；兼容后端字段尚未上线的过渡阶段。 */
    applicationScenarios?: string
  }>
}

export const getDatasetAssetUsageSummary = () =>
  http.get<ApiResponse<DatasetAssetUsageSummary>>('/api/dataset-assets/usage-summary', { baseURL: '/' })
