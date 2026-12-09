# 数据总览大屏后端接口调整说明

本文档说明前端近期新增或修改的接口要求。后端按本文调整后，前端无需再修改字段映射。

## 1. 应用数据集增加 URL 跳转

### 接口

```http
GET /api/bi/data-preview?data_type=2
Authorization: Bearer <token>
```

继续使用现有的 `data-preview` 接口，不需要新增独立的跳转接口。`data_type=2` 表示应用数据集，后端在原数组的每个数据项中增加 `url` 字段即可。

`data_type=1` 表示基础数据。基础数据不需要返回跳转地址，前端也不会触发跳转。

### 返回结构

```ts
interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

interface DatasetPreviewItem {
  dataset_name: string
  dataset_cnt: number
  url?: string
  key_list: Array<{
    key_name: string
    key_value: string | number
  }>
}
```

### 返回示例

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "dataset_name": "目标识别应用数据集",
      "dataset_cnt": 12580,
      "url": "https://example.com/data/application/target-recognition",
      "key_list": [
        {
          "key_name": "数据类型",
          "key_value": "目标识别"
        }
      ]
    }
  ]
}
```

### 字段要求和前端接入方式

- `url` 必须是完整的 `http://` 或 `https://` 地址，不支持相对路径及其他协议。
- 前端请求 `data_type=2` 后，将每项的 `url` 原样映射到应用数据集节点。
- 用户点击有 `url` 的应用数据集节点时，前端使用新标签页打开该地址。
- `url` 缺失或为空时，节点仍正常展示，但点击不会跳转。
- URL 格式或协议不合法时，前端提示“应用数据跳转地址无效”。

## 2. 左上角“数据资源完备性”直接修改原字段数值

### 接口

```http
GET /api/bi/data-overview
Authorization: Bearer <token>
```

不新增接口、不新增字段、不修改字段名。后端直接更新现有返回对象中的以下六个数值，前端按原字段直接展示，不重新计算：

| 字段 | 页面含义 | 类型 | 建议范围 |
| --- | --- | --- | --- |
| `datasetScore` | 综合进展 | number | 0–100 |
| `waveformScore` | 波形完备度 | number | 0–100 |
| `targetScore` | 目标完备度 | number | 0–100 |
| `clutterScore` | 杂波完备度 | number | 0–100 |
| `sceneScore` | 场景完备度 | number | 0–100 |
| `climateScore` | 气候完备度 | number | 0–100 |

### 返回示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalCnt": 12580000,
    "totalSize": 86.5,
    "qualityScore": 91,
    "datasetScore": 88,
    "waveformScore": 92,
    "targetScore": 86,
    "clutterScore": 81,
    "sceneScore": 90,
    "climateScore": 89
  }
}
```

### 注意事项

- 六个完备性字段必须返回 JSON 数字，例如返回 `88`，不要返回 `"88%"`。
- 页面会直接显示后端数值，并在界面上追加 `%`。
- `datasetScore` 是否由五项完备度计算以及采用何种权重，由后端业务规则决定；前端不做平均或兜底计算。
- `totalCnt` 和 `totalSize` 同时供中间顶部“数据总览”使用，请继续保留。
- `qualityScore` 当前页面不展示，但建议保留，以兼容其他调用方。

## 3. 数据集资产使用场景字段改为 `applicationScenarios`

### 接口

```http
GET /api/dataset-assets/usage-summary
Authorization: Bearer <token>
```

前端读取后端字段 `applicationScenarios`，不再读取 `applicationScenario`。

### 返回结构

```ts
interface DatasetAssetUsageSummary {
  totalCount: number
  monthUsageCount: number
  activeCount: number
  topByUsage: Array<{
    id: string
    name: string
    usageCount: number
    updatedAt: string
    applicationScenarios?: string
  }>
}
```

### 返回示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalCount": 320,
    "monthUsageCount": 1560,
    "activeCount": 86,
    "topByUsage": [
      {
        "id": "asset-001",
        "name": "目标识别数据集",
        "usageCount": 2105,
        "updatedAt": "2026-12-09T10:00:00+08:00",
        "applicationScenarios": "目标识别、态势分析"
      }
    ]
  }
}
```

`applicationScenarios` 当前按字符串接入。如果一条资产有多个应用场景，请由后端拼接为一个展示字符串，不要返回数组。前端超过十个字符时显示省略号，并通过标题提示展示完整内容。

## 后端验收清单

1. `GET /api/bi/data-preview?data_type=2` 的每个应用数据集项按需返回合法的完整 `url`。
2. 点击应用数据集节点能够在新标签页打开对应 URL；基础数据节点不跳转。
3. `GET /api/bi/data-overview` 沿用原六个完备性字段并返回数字类型的新数值。
4. 左上角综合进展和五项完备度与接口返回值完全一致。
5. `GET /api/dataset-assets/usage-summary` 使用 `applicationScenarios`，值为字符串。
6. 所有成功响应保持 `code: 200`，`data` 结构符合上述示例。
