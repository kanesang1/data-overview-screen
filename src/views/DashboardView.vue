<script setup lang="ts">
import CenterStage from '@/components/CenterStage.vue'
import LeftSidebar from '@/components/left/LeftSidebar.vue'
import RightSidebar from '@/components/right/RightSidebar.vue'
import background from '@/assets/img/bg/dashboard-background.png'
import headerBg from '@/assets/img/bg/dashboard-header.png'
import leftFrame from '@/assets/img/bg/dashboard-frame-left.png'
import rightFrame from '@/assets/img/bg/dashboard-frame-right.png'
import bottomFrame from '@/assets/img/bg/dashboard-footer.png'
import leftDecoration from '@/assets/img/bg/sidebar-decoration-left.png'
import rightDecoration from '@/assets/img/bg/sidebar-decoration-right.png'
import { dashboardLabels } from '@/config/dashboard-labels'

const labels = dashboardLabels.pageHeader

function handleEnterAdmin(): void {
  const params = new URLSearchParams(window.location.search)
  const returnUrl = params.get('returnUrl') || import.meta.env.VITE_ADMIN_URL

  if (!returnUrl) {
    window.alert('请从管理端进入')
    return
  }

  try {
    const target = new URL(returnUrl)
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      throw new Error('Unsupported admin URL protocol')
    }
    window.location.assign(target.href)
  } catch {
    window.alert('管理平台地址无效，请从管理端重新进入')
  }
}
</script>

<template>
  <main class="viewport"><div class="screen">
    <img class="screen__background" :src="background" alt="" /><img class="screen__frame screen__frame--left" :src="leftFrame" alt="" /><img class="screen__frame screen__frame--right" :src="rightFrame" alt="" /><img class="screen__header-art" :src="headerBg" alt="" /><img class="screen__footer-art" :src="bottomFrame" alt="" />
    <header class="topbar"><h1>{{ labels.title }}</h1><button type="button" @click="handleEnterAdmin">{{ labels.platform }}</button></header>
    <img class="sidebar-frame sidebar-frame--left" :src="leftDecoration" alt="" /><LeftSidebar class="column column--left" />
    <CenterStage />
    <img class="sidebar-frame sidebar-frame--right" :src="rightDecoration" alt="" /><RightSidebar class="column column--right" />
  </div></main>
</template>

<style scoped>
.viewport, .screen { position: fixed; inset: 0; overflow: hidden; }.viewport { background: #020812; }.screen { --sidebar-extra-width: 0vw; color: #d9f3ff; }.screen__background, .screen__frame, .screen__header-art, .screen__footer-art, .sidebar-frame { position: absolute; pointer-events: none; user-select: none; }.screen__background { z-index: 0; inset: 0; width: 100vw; height: 100vh; }.screen__frame { z-index: 5; top: 0; width: 60.7813vw; height: 100vh; }.screen__frame--left { left: 0; }.screen__frame--right { right: 0; }.screen__header-art { z-index: 2; top: 0; left: 0; width: 100vw; height: 8.8889vh; }.screen__footer-art { z-index: 4; bottom: 0; left: 30.4688vw; width: 39.8958vw; height: 3.8889vh; }.topbar { position: absolute; z-index: 6; top: 0; left: 0; width: 100vw; height: 8.8889vh; }.topbar h1 { margin: 2.2222vh 0 0; text-align: center; color: #d8f4ff; font-size: calc(1.6667vw * var(--dashboard-font-scale)); font-weight: 700; line-height: 4.4444vh; letter-spacing: .3646vw; text-shadow: 0 0 .625vw rgba(106, 203, 255, .8); }.topbar button { cursor: pointer; position: absolute; top: 2.4074vh; right: 2.0833vw; height: 2.963vh; padding: 0 .625vw; color: #d7f1ff; font-size: calc(.7292vw * var(--dashboard-font-scale)); border: 1px solid #3678bf; background: rgba(19, 61, 119, .78); }.sidebar-frame { z-index: 3; top: 8.4259vh; width: calc(22.9688vw + var(--sidebar-extra-width)); height: 90.2778vh; }.sidebar-frame--left { left: 1.0417vw; }.sidebar-frame--right { right: 1.0417vw; }.column { position: absolute; z-index: 4; top: calc(8.8889vh + 1.6667vh); width: calc(21.1458vw + var(--sidebar-extra-width)); bottom: 1.4815vh; }.column--left { left: 1.6667vw; }.column--right { right: 1.6667vw; }
@media (min-width: 1920px) and (min-height: 1080px) {
  .screen { --sidebar-extra-width: 1.5vw; }
  .column { --dashboard-font-scale: 1.17; }
}
@media (min-width: 2560px) and (min-height: 1440px) {
  .column { --dashboard-font-scale: 1.25; }
}
</style>
