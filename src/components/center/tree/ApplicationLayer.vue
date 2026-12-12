<!-- 应用数据层：将全部节点静态排布在弧形轨道上，并提供详情提示。 -->
<script setup lang="ts">
import { ref } from 'vue'
import applicationNodeActive from '@/assets/img/center/tree/two/application-node-active.svg'
import applicationNodeDefault from '@/assets/img/center/tree/two/application-node-default.svg'
import type { TreeNode } from '../types'
import { getArcStyle, type ArcLayout } from './arc-layout'
import { dashboardLabels } from '@/config/dashboard-labels'
import NodeDataTooltip from './components/NodeDataTooltip.vue'

defineProps<{ nodes: TreeNode[] }>()

const applicationArc: ArcLayout = { leftStart: 13, leftEnd: 75, edgeTop: 23, centerTop: 31.5 }
const selectedId = ref<number | null>(null)
const navigateToNode = (node: TreeNode) => {
  if (!node.url) return

  try {
    const target = new URL(node.url)
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      throw new Error('Unsupported application URL protocol')
    }
    window.open(target.href, '_blank', 'noopener,noreferrer')
  } catch {
    window.alert('应用数据跳转地址无效')
  }
}
</script>

<template>
  <section
    class="tree-layer"
    :class="{ 'has-active-tooltip': selectedId !== null }"
    :aria-label="dashboardLabels.centerTree.application.title"
  >
    <h2 class="layer-title layer-title--application">{{ dashboardLabels.centerTree.application.title }}</h2>
    <button
      v-for="(node, index) in nodes"
      :key="node.id"
      class="tree-node application-node"
      :class="{ 'is-active': selectedId === node.id }"
      :style="getArcStyle(index, nodes.length, applicationArc)"
      type="button"
      :aria-pressed="selectedId === node.id"
      @mouseenter="selectedId = node.id"
      @mouseleave="selectedId = null"
      @focus="selectedId = node.id"
      @blur="selectedId = null"
      @click="navigateToNode(node)"
    >
      <span class="application-visual">
        <img class="application-icon" :src="selectedId === node.id ? applicationNodeActive : applicationNodeDefault" alt="" />
      </span>
      <span class="node-label">{{ node.label }}</span>
      <NodeDataTooltip v-if="node.tooltip" :data="node.tooltip" />
    </button>
  </section>
</template>

<style scoped>
.application-node { top: 27.2%; width: 10.5%; }
.tree-layer.has-active-tooltip { z-index: 200; }
.application-visual { position: relative; display: block; width: 4.4146cqw; height: 4.1147cqw; margin: 0 auto; overflow: visible; transition: filter .25s ease; }
.application-icon { display: block; width: 100%; height: 100%; object-fit: contain; }
.application-node .node-label { display: -webkit-box; min-height: 2.5em; overflow: hidden; color: rgba(255,255,255,.70); font-size: calc(1.2476cqw * var(--dashboard-font-scale)); font-weight: 400; line-height: 1.2; white-space: pre-line; overflow-wrap: anywhere; transition: opacity .2s ease; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.application-node.is-active .application-visual { filter: drop-shadow(0 0 .7678cqw #63dcff); }
.application-node.is-active .node-label { color: #fff; font-weight: 700; }
.application-node.is-active :deep(.node-data-tooltip) { display: block; }
</style>
