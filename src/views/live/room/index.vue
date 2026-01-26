<template>
  <div class="app-container">
    <!-- 查询区 -->
    <el-card shadow="never" class="mb10">
      <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="90px">
        <el-form-item label="直播间名称" prop="name">
          <el-input v-model="queryParams.name" placeholder="请输入直播间名称" clearable style="width: 240px"
            @keyup.enter="handleQuery" />
        </el-form-item>

        <!-- <el-form-item label="时间" prop="createTimeRange">
          <el-date-picker v-model="createTimeRange" type="daterange" range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 320px" />
        </el-form-item> -->

        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          <!-- <el-button type="success" icon="Download" @click="handleExportUsers">
            导出（每行=用户）
          </el-button> -->
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 列表区 -->
    <el-card shadow="never">
      <div class="toolbar mb10">
        <!-- <div class="toolbar-left">
          <div class="title">
            直播间概览
          </div>
        </div> -->

        <!-- <div class="toolbar-right">
          <el-select v-model="sortBy" style="width: 220px" placeholder="排序方式">
            <el-option label="用户数量：从多到少" value="userCountDesc" />
            <el-option label="用户数量：从少到多" value="userCountAsc" />
            <el-option label="最近活跃：最新" value="lastActiveDesc" />
            <el-option label="最近活跃：最早" value="lastActiveAsc" />
          </el-select>
        </div> -->
      </div>

      <el-skeleton :loading="loading" animated>
        <el-row :gutter="12">
          <!-- 关键：xl=4 -> 一行6个；lg=6 -> 一行4个；md=8 -> 一行3个；sm=12 -> 一行2个；xs=24 -> 1个 -->
          <el-col v-for="item in roomList" :key="item.id" :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
            <el-card shadow="hover" class="room-card" @click="goUsers(item)">
              <!-- 顶部 -->
              <div class="card-head">
                <div class="room-name" :title="item.name">{{ item.name }}</div>

                <div class="right-count">
                  <div class="num">{{ item.userCount ?? 0 }}</div>
                  <div class="txt">用户</div>
                </div>
              </div>

              <!-- 最近活跃 + 四状态同一行 -->
              <div class="room-info">
                <div class="info-left">
                  <span class="info-label">最近活跃</span>
                  <span class="info-value" :title="formatMDHM(item.lastActiveTime)">
                    {{ formatMDHM(item.lastActiveTime) || '-' }}
                  </span>
                </div>

                <div class="status-row">
                  <el-tag size="small" class="tag tag-0" effect="light">未处理 {{ item.status0Count ?? 0 }}</el-tag>
                  <el-tag size="small" class="tag tag-1" effect="light">已追单 {{ item.status1Count ?? 0 }}</el-tag>
                  <el-tag size="small" class="tag tag-2" effect="light">已成交 {{ item.status2Count ?? 0 }}</el-tag>
                  <el-tag size="small" class="tag tag-3" effect="light">联系不上 {{ item.status3Count ?? 0 }}</el-tag>
                </div>
              </div>
              <!-- 进度条 + 按钮 同一行 -->
              <div class="bottom-row">
                <div class="progress-block">
                  <div class="progress-title">
                    <span>未处理</span>
                    <span class="pct">{{ unhandledPercent(item) }}%</span>
                  </div>
                  <el-progress :percentage="unhandledPercent(item)" :show-text="false" />
                </div>

                <el-button class="detail-btn" type="success" plain icon="View" @click.stop="goUsers(item)">
                  进入详情
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-empty v-if="!loading && (!roomList || roomList.length === 0)" description="暂无数据" />
      </el-skeleton>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listRooms, exportRoomUsers } from '@/api/live'
import { saveAsXlsx } from '@/views/live/user/utils/download'

const router = useRouter()
const loading = ref(false)
const roomList = ref([])

const queryParams = reactive({
  name: undefined,
  beginTime: undefined,
  endTime: undefined
})

const createTimeRange = ref([])

// 默认排序
const sortBy = ref('userCountDesc')

// 排序变化 -> 重新请求后端
watch(sortBy, () => getList())

function buildQuery() {
  const q = { ...queryParams }

  if (createTimeRange.value && createTimeRange.value.length === 2) {
    const beginDate = String(createTimeRange.value[0]).substring(0, 10)
    const endDate = String(createTimeRange.value[1]).substring(0, 10)
    q.beginTime = `${beginDate} 00:00:00`
    q.endTime = `${endDate} 23:59:59`
  } else {
    q.beginTime = undefined
    q.endTime = undefined
  }

  q.sortBy = sortBy.value
  return q
}

async function getList() {
  loading.value = true
  try {
    const res = await listRooms(buildQuery())
    roomList.value = res?.rows || res?.data || res || []
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  getList()
}

function resetQuery() {
  queryParams.name = undefined
  createTimeRange.value = []
  getList()
}

function goUsers(row) {
  router.push({
    path: `/live/room/${row.id}/users`,
    query: { roomName: row.name }
  })
}

// async function handleExportUsers() {
//   try {
//     const blobRes = await exportRoomUsers(buildQuery())
//     const blob = blobRes?.data || blobRes
//     saveAsXlsx(blob, `直播间用户_${new Date().toISOString().slice(0, 10)}.xlsx`)
//   } catch (e) {
//     ElMessage.error('导出失败，请检查后端导出接口是否已接入 Excel 工具')
//   }
// }

/** MM-DD HH:mm */
function formatMDHM(v) {
  if (!v) return ''
  // 兼容 "2026-01-09T19:03:58" / "2026-01-09 19:03:58"
  const s = String(v).replace('T', ' ').replace(/-/g, '/')
  const d = new Date(s)
  if (isNaN(d.getTime())) return String(v)

  const MM = String(d.getMonth() + 1).padStart(2, '0')
  const DD = String(d.getDate()).padStart(2, '0')
  const HH = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${MM}-${DD} ${HH}:${mm}`
}


function unhandledPercent(item) {
  const total = Number(item?.userCount ?? 0)
  if (!total) return 0
  const unhandled = Number(item?.status0Count ?? 0)
  const pct = Math.round((unhandled / total) * 100)
  return Math.max(0, Math.min(100, pct))
}

onMounted(getList)
</script>

<style scoped>
.mb10 {
  margin-bottom: 10px;
}

/* 工具栏 */
.toolbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.title {
  font-size: 18px;
  font-weight: 800;
  color: var(--el-text-color-primary);
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.sub {
  font-size: 12px;
  font-weight: 400;
  color: var(--el-text-color-secondary);
}

.room-card {
  cursor: pointer;
  margin-bottom: 12px;
  border-radius: 12px;
  overflow: hidden;
}

/* 头部 */
.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.room-name {
  font-size: 15px;
  font-weight: 800;
  color: var(--el-text-color-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 74%;
}

.right-count {
  text-align: right;
  min-width: 54px;
}

.right-count .num {
  font-size: 20px;
  line-height: 20px;
  font-weight: 900;
  color: var(--el-text-color-primary);
}

.right-count .txt {
  margin-top: 2px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

/* 最近活跃 + 状态 同行块 */
.row-line {
  margin-top: 10px;
  padding: 10px 10px;
  border-radius: 10px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.meta-inline {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 130px;
}

.meta-k {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.meta-v {
  font-size: 13px;
  font-weight: 800;
  color: var(--el-text-color-primary);
}

/* 状态胶囊（保留彩色） */
.status-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.pill {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  border: 1px solid transparent;
  user-select: none;
}

.pill-gray {
  color: var(--el-color-info);
  background: color-mix(in srgb, var(--el-color-info) 20%, transparent);
  border-color: color-mix(in srgb, var(--el-color-info) 38%, transparent);
}

.pill-orange {
  color: var(--el-color-warning);
  background: color-mix(in srgb, var(--el-color-warning) 20%, transparent);
  border-color: color-mix(in srgb, var(--el-color-warning) 38%, transparent);
}

.pill-green {
  color: var(--el-color-success);
  background: color-mix(in srgb, var(--el-color-success) 20%, transparent);
  border-color: color-mix(in srgb, var(--el-color-success) 38%, transparent);
}

.pill-red {
  color: var(--el-color-danger);
  background: color-mix(in srgb, var(--el-color-danger) 20%, transparent);
  border-color: color-mix(in srgb, var(--el-color-danger) 38%, transparent);
}

/* 进度条 + 按钮 同行 */
.bottom-row {
  margin-top: 10px;
  padding: 10px 10px;
  border-radius: 10px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);

  display: flex;
  align-items: center;
  gap: 10px;
}

/* 左侧进度区域：撑满剩余 */
.progress-block {
  flex: 1;
  min-width: 0;
}

.progress-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.pct {
  font-weight: 800;
  color: var(--el-text-color-primary);
}

/* 右侧按钮：固定宽度，避免挤压进度条 */
.detail-btn {
  flex: 0 0 auto;
  white-space: nowrap;
}

.room-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  /* 关键：不够宽时自动换行，但不会溢出 */
}

.info-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 140px;
  /* 关键：保证“最近活跃+时间”有基本宽度 */
}

.info-label {
  font-size: 12px;
  opacity: 0.75;
}

.info-value {
  font-weight: 600;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* 关键：时间太长就省略，不会撑爆 */
  max-width: 180px;
  /* 你卡片更窄可调小，比如 140 */
}

.status-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  /* 关键：tag 不够就换行 */
  justify-content: flex-end;
}

/* tag 颜色（保留你喜欢的那种“好看”效果） */
.tag {
  border: none;
  font-weight: 600;
}

/* 下面的颜色不依赖 element 主题，暗色模式也能看清 */
.tag-0 {
  background: rgba(64, 158, 255, .14);
  color: #409EFF;
}

/* 未处理 蓝 */
.tag-1 {
  background: rgba(230, 162, 60, .16);
  color: #E6A23C;
}

/* 已跟进 橙 */
.tag-2 {
  background: rgba(103, 194, 58, .16);
  color: #67C23A;
}

/* 已成交 绿 */
.tag-3 {
  background: rgba(245, 108, 108, .16);
  color: #F56C6C;
}

/* 无效 红 */
</style>
