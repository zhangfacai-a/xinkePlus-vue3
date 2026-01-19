<script setup lang="ts">
const tips = [
  '直播间数据每 5 分钟自动刷新',
  '评论导出支持大数据量，请避免高峰期操作',
  '测试环境数据每日凌晨自动清理',
  '如发现异常数据，请联系管理员'
]
</script>

<template>
  <div class="home-root">
    <!-- 欢迎区 -->
    <el-card shadow="never" class="welcome-card">
      <div class="welcome-title">欢迎使用直播运营管理系统</div>
      <div class="welcome-desc">
        本系统用于直播间管理、用户行为分析、评论监控及数据导出，
        适用于日常运营与数据分析场景。
      </div>
    </el-card>

    <!-- 快速说明 -->
    <el-row :gutter="16" class="mt16">
      <el-col>
        <el-card shadow="never" class="info-card">
          <div class="info-title">主要功能</div>
          <ul class="info-list">
            <li>直播间列表与实时数据</li>
            <li>用户状态与行为跟踪</li>
            <li>评论查看与导出</li>
            <li>运营数据统计</li>
          </ul>
        </el-card>
      </el-col>


    </el-row>

    <!-- 底部信息 -->
    <el-card shadow="never" class="footer-card mt16">
      <div class="footer-row">
        <span>当前环境：<b>DEV</b></span>
        <span>系统版本：<b>v1.0.0</b></span>
        <span>最近更新：<b>2026-01-10</b></span>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.home-root {
  padding: 20px;
}

/* 欢迎卡片 */
.welcome-card {
  padding: 20px;
}

.welcome-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--el-text-color-primary);
}

.welcome-desc {
  font-size: 14px;
  color: var(--el-text-color-regular);
  line-height: 1.6;
}

/* 信息卡片 */
.info-card {
  min-height: 200px;
}

.info-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
}

.info-list {
  padding-left: 18px;
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 14px;
}

.info-list li {
  line-height: 1.8;
}

/* 底部 */
.footer-card {
  padding: 12px 20px;
}

.footer-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.mt16 {
  margin-top: 16px;
}
</style>
