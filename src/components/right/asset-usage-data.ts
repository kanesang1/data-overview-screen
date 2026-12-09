export interface AssetUsageItem {
  id: string
  assetName: string
  usageCount: number
  applicationScenarios: string
}

// 后端未返回 applicationScenarios 时的临时兜底数据；字段稳定上线后可删除。
export const temporaryApplicationScenarios = ['文字占位显示应用场景', 'xxxxx', 'xxxxx', 'xxxxx', 'xxxxx']

// 新接口提供后，将返回数据映射为此结构，传入 AssetUsageRanking 的 items 属性。
export const assetUsagePreview: AssetUsageItem[] = [
  { id: '1', assetName: 'xx目标识别场景-2024Q3', usageCount: 2105, applicationScenarios: temporaryApplicationScenarios[0] },
  { id: '2', assetName: 'xx质心xx场景-2024批次A', usageCount: 1862, applicationScenarios: temporaryApplicationScenarios[1] },
  { id: '3', assetName: 'xxxxxx场景-2023批次C', usageCount: 1504, applicationScenarios: temporaryApplicationScenarios[2] },
  { id: '4', assetName: 'xx冲淡xx场景-2024批次B', usageCount: 980, applicationScenarios: temporaryApplicationScenarios[3] },
  { id: '5', assetName: 'xx质心xx场景-2022批次A', usageCount: 760, applicationScenarios: temporaryApplicationScenarios[4] },
]
