<script setup lang="ts">
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { computed, onMounted, ref, shallowRef } from 'vue'
import { getDataAssetSource, getDataOverview } from '@/api'
import type { DataOverviewData, DataSourceData } from '@/api'
import { dashboardLabels } from '@/config/dashboard-labels'
import EChart from '@/components/EChart.vue'
import PanelSection from '@/components/PanelSection.vue'
import qualityIcon from '@/assets/img/left/panel-icon-quality.svg'
import sourceIcon from '@/assets/img/left/panel-icon-source.svg'
import qualityDimensions from '@/assets/img/left/quality-dimensions.png'

const labels = { quality: dashboardLabels.leftTop.title, source: dashboardLabels.leftBottom.title }
const qualityDetail = ref<DataOverviewData>()
const dimensions = computed(() => qualityDetail.value ? [
  { name: dashboardLabels.common.qualityDimensions.fieldLabels.waveformScore, value: qualityDetail.value.waveformScore, field: 'waveformScore' as const },
  { name: dashboardLabels.common.qualityDimensions.fieldLabels.targetScore, value: qualityDetail.value.targetScore, field: 'targetScore' as const },
  { name: dashboardLabels.common.qualityDimensions.fieldLabels.clutterScore, value: qualityDetail.value.clutterScore, field: 'clutterScore' as const },
  { name: dashboardLabels.common.qualityDimensions.fieldLabels.sceneScore, value: qualityDetail.value.sceneScore, field: 'sceneScore' as const },
  { name: dashboardLabels.common.qualityDimensions.fieldLabels.climateScore, value: qualityDetail.value.climateScore, field: 'climateScore' as const },
] : [])
const sourceDefinitions: Array<{ name: string; key: keyof DataSourceData }> = [
  { name: dashboardLabels.common.dataSources.fieldLabels.actual, key: 'actual' },
  { name: dashboardLabels.common.dataSources.fieldLabels.simulation, key: 'simulation' },
  { name: dashboardLabels.common.dataSources.fieldLabels.imported, key: 'imported' },
]
const sourceLegend = ref(sourceDefinitions.map((item) => ({ ...item, value: 0 })))
const sourceColors = [['#60FCFF', '#0080FF'], ['#4388FF', '#2D3FFF'], ['#9B3BFB', '#7E22DB']]
const createSourceSeriesData = () => sourceLegend.value.map((item, index) => ({
  name: item.key,
  value: item.value,
  tooltip: { show: item.value !== 0 },
  itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: sourceColors[index][0] }, { offset: 1, color: sourceColors[index][1] }]) },
}))
const sourceOption = shallowRef<EChartsOption>({
  tooltip: {
    trigger: 'item', backgroundColor: 'rgba(5, 21, 45, .94)', borderColor: '#2c8fdb', textStyle: { color: '#dff4ff' },
    formatter: params => {
      const datum = params as { name: string; value: number }
      return (sourceLegend.value.find(item => item.key === datum.name)?.name ?? datum.name) + '<br/>' + datum.value + dashboardLabels.leftBottom.fieldUnit
    },
  },
  legend: { show: false, selectedMode: true },
  series: [{ type: 'pie', stillShowZeroSum: false, radius: ['58%', '88%'], center: ['50%', '56%'], startAngle: 90, label: { show: false }, emphasis: { scale: false }, itemStyle: { borderWidth: 0 }, data: [] }],
})
const sourceChart = ref<InstanceType<typeof EChart>>()
const sourceSelection = ref(sourceDefinitions.map(() => true))
const toggleSource = (index: number) => {
  sourceSelection.value[index] = !sourceSelection.value[index]
  sourceChart.value?.dispatchAction({ type: 'legendToggleSelect', name: sourceLegend.value[index].key })
}

const loadQualityDetail = async () => {
  const response = await getDataOverview()
  if (response.code === 200) qualityDetail.value = response.data
}

const loadAssetSource = async () => {
  const response = await getDataAssetSource()
  if (response.code !== 200 || !response.data) return
  sourceLegend.value = sourceDefinitions.map((item) => ({ ...item, value: response.data[item.key] }))
  sourceOption.value = {
    ...sourceOption.value,
    series: [{ ...((sourceOption.value.series as object[])[0]), data: createSourceSeriesData() }],
  }
}

onMounted(() => {
  void Promise.allSettled([loadQualityDetail(), loadAssetSource()])
})
</script>

<template>
  <aside class="left-sidebar">
    <PanelSection :title="labels.quality" :icon="qualityIcon">
      <div class="quality-visual"><img class="quality-dimensions" :src="qualityDimensions" alt="" /><div class="quality-summary"><strong>{{ dashboardLabels.leftTop.dimensionTitle }}</strong></div><div class="dimension-list"><div v-for="item in dimensions" :key="item.name"><span>{{ item.name }}</span><b>{{ item.value }}<small>{{ dashboardLabels.common.qualityDimensions.fieldUnits[item.field] }}</small></b></div></div></div>
    </PanelSection>
    <PanelSection class="panel-section--secondary" :title="labels.source" :icon="sourceIcon">
      <div class="source-chart"><EChart ref="sourceChart" :option="sourceOption" /></div>
      <div class="source-legend"><button v-for="(item, index) in sourceLegend" :key="item.key" :class="{ 'is-muted': !sourceSelection[index] }" type="button" @click="toggleSource(index)"><i class="dot" :style="{ backgroundImage: 'linear-gradient(' + sourceColors[index].join(', ') + ')' }" />{{ item.name }} {{ item.value }}{{ dashboardLabels.leftBottom.fieldUnit }}</button></div>
    </PanelSection>
  </aside>
</template>

<style scoped>
.left-sidebar { display: flex; align-items: flex-start; flex-direction: column; gap: 0; }.left-sidebar :deep(.panel-section) { width: 100%; }.left-sidebar :deep(.panel-section--secondary) { width: calc(17.7083vw + var(--sidebar-extra-width, 0vw)); }
.quality-visual { position: relative; width: calc(100% - .5729vw); height: 36.0185vh; margin-left: .2865vw; }.quality-visual::before { content: ''; position: absolute; z-index: 1; top: 7.4074vh; left: 50%; width: 11.9792vw; height: 4.4444vh; border-radius: 50%; background: radial-gradient(ellipse, rgba(79,210,255,.78) 0%, rgba(25,143,255,.42) 40%, rgba(0,111,255,0) 74%); filter: blur(.2083vw); transform: translateX(-50%) scale(.84); transform-origin: center; opacity: .48; mix-blend-mode: screen; pointer-events: none; animation: quality-platform-breathe 2.8s ease-in-out infinite; }.quality-dimensions { position: absolute; top: 1.2963vh; left: 0; display: block; width: 100%; height: 24.9074vh; }.quality-summary { position: absolute; z-index: 2; top: 3.7037vh; left: 0; width: 100%; text-align: center; }.quality-summary strong { display: block; font-size: calc(1.1458vw * var(--dashboard-font-scale)); font-weight: 700; line-height: normal; background: linear-gradient(180deg, #fff 0%, #64c7ff 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }.dimension-list { position: absolute; z-index: 2; inset: .7407vh 0 0; text-align: center; pointer-events: none; }.dimension-list > div { position: absolute; width: 3.6458vw; transform: translateX(-50%); }.dimension-list > div:nth-child(1) { top: 22.7778vh; left: 6.53%; }.dimension-list > div:nth-child(2) { top: 24.7222vh; left: 26.25%; }.dimension-list > div:nth-child(3) { top: 25.5556vh; left: 48.96%; }.dimension-list > div:nth-child(4) { top: 24.7222vh; left: 71.29%; }.dimension-list > div:nth-child(5) { top: 22.7778vh; left: 93.06%; }.dimension-list span { display: block; color: #fff; font-size: calc(.7292vw * var(--dashboard-font-scale)); line-height: 1.4815vh; white-space: nowrap; }.dimension-list b { display: block; white-space: nowrap; margin-top: .3704vh; color: #95e5ff; font-size: calc(.7292vw * var(--dashboard-font-scale)); font-weight: 700; line-height: 1.6667vh; }.dimension-list small { margin-left: .1042vw; color: rgba(255,255,255,.6); font-size: calc(.625vw * var(--dashboard-font-scale)); font-weight: 400; }.source-chart { width: calc(17.7083vw + var(--sidebar-extra-width, 0vw)); height: 23.1481vh; margin-top: 2.5926vh; }.source-legend { display: grid; grid-template-columns: repeat(2, max-content); justify-content: center; width: calc(17.7083vw + var(--sidebar-extra-width, 0vw)); gap: .7407vh 1.0417vw; margin-top: 5vh; color: #c5e8ff; font-size: calc(.625vw * var(--dashboard-font-scale)); line-height: 1.2; }.source-legend button { width: 100%; padding:0; color:inherit; font:inherit; text-align:left; white-space:nowrap; border:0; outline:0; appearance:none; -webkit-appearance:none; border-radius:0; box-shadow:none; background:transparent; cursor:pointer; }.source-legend .is-muted { opacity:.35; }.dot { display: inline-block; width: .5208vw; height: .5208vw; margin-right: .4167vw; vertical-align: -.0521vw; }
@keyframes quality-platform-breathe {
  0%, 100% { opacity: .42; filter: blur(.2083vw); transform: translateX(-50%) scale(.84); }
  50% { opacity: 1; filter: blur(.3646vw); transform: translateX(-50%) scale(1.08); }
}
@media (prefers-reduced-motion: reduce) { .quality-visual::before { animation: none; } }
</style>
