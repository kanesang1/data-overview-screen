<script setup lang="ts">
import { computed } from 'vue'
import PanelSection from '@/components/PanelSection.vue'
import appIcon from '@/assets/img/right/panel-icon-application.svg'
import goldCrown from '@/assets/img/right/ranking-crown-gold.svg'
import silverCrown from '@/assets/img/right/ranking-crown-silver.svg'
import bronzeCrown from '@/assets/img/right/ranking-crown-bronze.svg'
import { assetUsagePreview, type AssetUsageItem } from './asset-usage-data'

const props = withDefaults(defineProps<{ items?: readonly AssetUsageItem[]; loading?: boolean; error?: string }>(), {
  items: () => assetUsagePreview,
})
defineEmits<{ retry: [] }>()
const rows = computed(() => props.items.slice(0, 5))
const crowns = [goldCrown, silverCrown, bronzeCrown]
// 使用次数暂不展示；恢复时只需将此开关改为 true。
const showUsageCount = false
</script>

<template>
  <PanelSection title="数据集资产使用" :icon="appIcon">
    <div class="asset-usage-content">
      <table class="asset-usage-table" :class="{ 'asset-usage-table--without-count': !showUsageCount }" aria-label="数据集资产使用排名">
        <colgroup><col class="rank-column" /><col class="name-column" /><col v-if="showUsageCount" class="count-column" /><col class="scenario-column" /></colgroup>
        <thead><tr><th scope="col">排名</th><th scope="col">资产名称</th><th v-if="showUsageCount" scope="col">使用次数</th><th scope="col">应用场景</th></tr></thead>
        <tbody>
          <tr v-if="loading || error || !rows.length"><td :colspan="showUsageCount ? 4 : 3" class="usage-status" aria-live="polite">{{ loading ? '加载中…' : error || '暂无使用数据' }}<button v-if="error && !loading" type="button" @click="$emit('retry')">重试</button></td></tr>
          <tr v-for="(item, index) in rows" :key="item.id">
            <td class="rank-cell">
              <span v-if="index < 3" class="rank-medal" :class="'rank-medal--' + (index + 1)">
                <img :src="crowns[index]" alt="" /><span>{{ index + 1 }}</span>
              </span>
              <span v-else>{{ index + 1 }}</span>
            </td>
            <td class="asset-name" :title="item.assetName"><span class="cell-text">{{ item.assetName }}</span></td>
            <td v-if="showUsageCount" class="usage-count">{{ item.usageCount }}</td>
            <td class="application-scenario" :title="item.applicationScenarios"><span class="cell-text">{{ item.applicationScenarios }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </PanelSection>
</template>

<style scoped>
/* 1920 × 1080 设计基准；与大屏现有 vw / vh 布局同步缩放。 */
.asset-usage-content { box-sizing: border-box; width: 100%; height: 36.0185vh; padding: 1.481481vh .520833vw 0; }
.asset-usage-table { width: 100%; margin: 0; border-collapse: collapse; table-layout: fixed; }
.rank-column { width: 11%; }
.name-column { width: 44.5%; }
.count-column { width: 16%; }
.scenario-column { width: 34%; }
.asset-usage-table--without-count .scenario-column { width: 44.5%; }
th, td { box-sizing: border-box; padding: 0 .104167vw; line-height: normal; }
thead tr { height: 2.962963vh; background: #213354; box-shadow: 0 -.092593vh 0 0 rgba(0, 0, 0, .1) inset; }
th { color: rgba(255, 255, 255, .6); text-align: center; font-size: calc(.625vw * var(--dashboard-font-scale)); font-weight: 400; }
th:nth-child(2), .asset-name, th:nth-child(3), .usage-count, th:nth-child(4), .application-scenario { text-align: left; }
tbody tr { height: 4.444444vh; background: rgba(30, 63, 126, .26); box-shadow: 0 -.092593vh 0 0 rgba(255, 255, 255, .1) inset; }
.rank-cell { color: rgba(255, 255, 255, .6); text-align: center; font-size: calc(.625vw * var(--dashboard-font-scale)); font-weight: 500; }
.rank-medal { position: relative; display: inline-block; width: 1.5625vw; height: 2.314815vh; vertical-align: middle; font-size: calc(.625vw * var(--dashboard-font-scale)); font-weight: 900; text-shadow: .026042vw .046296vh 0 rgba(255, 255, 255, .7); }
.rank-medal img { display: block; width: 100%; height: 100%; }
.rank-medal > span { position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: center; padding-bottom: .092593vh; }
.rank-medal--1 { color: #895000; }
.rank-medal--2 { color: #606060; }
.rank-medal--3 { color: #5b3717; }
.asset-name, .application-scenario { color: rgba(255, 255, 255, .8); font-size: calc(.625vw * var(--dashboard-font-scale)); font-weight: 400; }
.usage-count { color: #1bffe1; font-size: calc(.625vw * var(--dashboard-font-scale)); font-weight: 700; font-variant-numeric: tabular-nums; }
.usage-status { text-align: center; color: rgba(255,255,255,.6); font-size: calc(.677083vw * var(--dashboard-font-scale)); }
.usage-status button { margin-left: .520833vw; border: 0; padding: 0; background: transparent; color: #1bffe1; cursor: pointer; }
.cell-text { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (min-width: 1920px) and (min-height: 1080px) {
  .cell-text {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.2;
  }
}
</style>
