<template>
  <div class="app-container">
    <!-- 顶部信息栏 -->
    <el-card shadow="never" class="mb10 header-card">
      <div class="header-row">
        <div class="title">
          <span class="label">直播间：</span>
          <span class="value">{{ roomName || roomIdNum || '-' }}</span>
        </div>
        <div class="actions">
          <el-button type="success" icon="Download" @click="handleExportComments" :disabled="!roomIdNum">
            导出
          </el-button>
          <el-button icon="Back" @click="goBack">返回</el-button>
        </div>
      </div>
    </el-card>

    <!-- 查询 -->
    <el-card shadow="never" class="mb10 filter-card">
      <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="78px" class="filter-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="queryParams.username" placeholder="请输入用户名" clearable style="width: 220px"
            @keyup.enter="handleQuery" />
        </el-form-item>

        <el-form-item label="出现时间" prop="userTimeRange">
          <el-date-picker v-model="userTimeRange" type="daterange" range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss" style="width: 320px" />
        </el-form-item>

        <el-form-item label="状态" prop="status" class="status-filter">
          <div class="seg">
            <button class="seg-btn" :class="{ active: queryParams.status === undefined }"
              @click.prevent="setStatusFilter(undefined)">
              全部
            </button>
            <button class="seg-btn s0" :class="{ active: queryParams.status === 0 }"
              @click.prevent="setStatusFilter(0)">
              未处理
            </button>
            <button class="seg-btn s1" :class="{ active: queryParams.status === 1 }"
              @click.prevent="setStatusFilter(1)">
              已跟进
            </button>
            <button class="seg-btn s2" :class="{ active: queryParams.status === 2 }"
              @click.prevent="setStatusFilter(2)">
              已成交
            </button>
            <button class="seg-btn s3" :class="{ active: queryParams.status === 3 }"
              @click.prevent="setStatusFilter(3)">
              无效
            </button>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery" :disabled="!roomIdNum">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery" :disabled="!roomIdNum">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户卡片列表 -->
    <el-card shadow="never" class="list-card">
      <el-skeleton :loading="loading" animated>
        <el-row :gutter="12" class="grid">
          <!-- lg=4 => 6列，自动换行不破板 -->
          <el-col v-for="item in userList" :key="item.id" :xs="24" :sm="12" :md="8" :lg="4">
            <div class="u-card" :class="statusBgClass(item.status)" @click="openComments(item)">
              <div class="u-top">
                <div class="u-name" :title="item.username">
                  {{ item.username || ('用户#' + item.id) }}
                </div>
                <span class="u-badge" :class="badgeClass(item.status)">
                  {{ statusText(item.status) }}
                </span>
              </div>

              <div class="u-mid">
                <div class="u-meta" :title="item.createTime || ''">
                  <span class="u-meta-k">出现：</span>
                  <span class="u-meta-v">{{ formatDateTime(item.createTime) }}</span>
                </div>

                <div class="u-actions">
                  <el-button type="primary" link icon="ChatDotRound" @click.stop="openComments(item)">
                    查看评论
                  </el-button>
                </div>
              </div>

              <div class="u-bottom" @click.stop>
                <el-select v-model="item.status" size="small" style="width: 140px"
                  @change="val => onStatusChange(item, val)">
                  <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </div>
            </div>
          </el-col>
        </el-row>

        <div class="load-more" v-if="!loading && userList && userList.length">
          <div class="lm-inner">
            <div class="lm-meta">
              <span class="lm-text">已加载 <b>{{ userList.length }}</b> / <b>{{ total }}</b></span>
              <span class="lm-sub" v-if="finished">已到底啦</span>
              <span class="lm-sub" v-else-if="loadingMore">加载中…</span>
              <span class="lm-sub" v-else>继续加载更多用户</span>
            </div>

            <el-progress :percentage="total ? Math.min(100, Math.round((userList.length / total) * 100)) : 0"
              :stroke-width="10" :show-text="false" class="lm-progress" />

            <el-button class="lm-btn" :loading="loadingMore" :disabled="finished" size="large"
              @click="() => { queryParams.pageNum++; getUsers(true) }">
              {{ finished ? '没有更多了' : '加载更多' }}
            </el-button>
          </div>
        </div>
      </el-skeleton>
    </el-card>

    <!-- 评论弹窗 -->
    <el-dialog v-model="commentDialog.open" :title="`用户评论：${commentDialog.username || ''}`" width="860px"
      append-to-body>
      <el-form :model="commentDialog.query" :inline="true" label-width="78px" class="mb10">
        <el-form-item label="内容" prop="content">
          <el-input v-model="commentDialog.query.content" placeholder="模糊搜索评论内容" clearable style="width: 260px"
            @keyup.enter="getComments" />
        </el-form-item>

        <el-form-item label="评论时间">
          <el-date-picker v-model="commentTimeRange" type="daterange" range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss" style="width: 320px" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" icon="Search" @click="getComments">搜索</el-button>
          <el-button icon="Refresh" @click="resetComments">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="commentDialog.loading" :data="commentDialog.list" height="420">
        <el-table-column label="评论时间" prop="createTime" width="180" />
        <el-table-column label="评论内容" prop="content" min-width="520" show-overflow-tooltip />
      </el-table>

      <template #footer>
        <el-button @click="commentDialog.open = false">关闭</el-button>
      </template>

    </el-dialog>


  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listUsers, updateUserStatus, listComments, exportRoomUserComments } from '@/api/live'
import { saveAsXlsx } from '@/views/live/user/utils/download'
import { saveAs } from 'file-saver'


const route = useRoute()
const router = useRouter()

const roomName = route.query.roomName
const total = ref(0)
const finished = ref(false)
const loadingMore = ref(false)
/** ✅ roomId 强校验：永远不把 NaN 发给后端 */
const roomIdNum = computed(() => {
  const raw = route.params.roomId
  const n = Number.parseInt(String(raw ?? ''), 10)
  return Number.isFinite(n) ? n : null
})

const loading = ref(false)
const userList = ref([])

const statusOptions = [
  { value: 0, label: '未处理' },
  { value: 1, label: '已追单' },
  { value: 2, label: '已成交' },
  { value: 3, label: '联系不上' }
]

const queryParams = reactive({
  pageNum: 1,
  pageSize: 60,
  roomId: null,
  username: undefined,
  status: undefined,
  beginTime: undefined,
  endTime: undefined
})

const userTimeRange = ref([])

function setStatusFilter(v) {
  queryParams.status = v
  getUsers()
}

function buildUserQuery() {
  if (!queryParams.roomId) return null
  const q = { ...queryParams }

  if (userTimeRange.value && userTimeRange.value.length === 2) {
    const begin = userTimeRange.value[0]
    const endDate = String(userTimeRange.value[1]).substring(0, 10)
    q.beginTime = begin
    q.endTime = endDate + ' 23:59:59'
  } else {
    q.beginTime = undefined
    q.endTime = undefined
  }
  return q
}

async function getUsers(append = false) {
  const q = buildUserQuery()
  if (!q) return

  if (append) {
    if (loadingMore.value || finished.value) return
    loadingMore.value = true
  } else {
    loading.value = true
    finished.value = false
    queryParams.pageNum = 1
  }

  try {
    const res = await listUsers(q)
    const rows = res?.rows || []
    total.value = res?.total || 0

    if (append) {
      userList.value = userList.value.concat(rows)
    } else {
      userList.value = rows
    }

    // 如果本次拿到的数量 < pageSize，说明到底了
    if (rows.length < queryParams.pageSize) finished.value = true
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}


function handleQuery() {
  getUsers()
}

function resetQuery() {
  queryParams.username = undefined
  queryParams.status = undefined
  userTimeRange.value = []
  getUsers()
}

function goBack() {
  router.push('/live/room')
}

async function onStatusChange(row, newStatus) {
  try {
    await updateUserStatus({ userId: row.id, status: newStatus })
    ElMessage.success('状态已更新')
  } catch (e) {
    ElMessage.error('更新失败')
    getUsers()
  }
}

/** ✅ 监听 roomId：非法直接回列表页 */
watch(
  () => route.params.roomId,
  () => {
    queryParams.roomId = roomIdNum.value
    if (!queryParams.roomId) {
      ElMessage.error('roomId 不正确，请从直播间列表进入详情页')
      router.push('/live/room')
      return
    }
    getUsers()
  },
  { immediate: true }
)

/** ===== 评论弹窗 ===== */
const commentDialog = reactive({
  open: false,
  loading: false,
  userId: null,
  username: '',
  query: {
    userId: null,
    content: undefined,
    beginTime: undefined,
    endTime: undefined
  },
  list: []
})

const commentTimeRange = ref([])

function buildCommentQuery() {
  const q = { ...commentDialog.query }
  q.userId = commentDialog.userId

  if (commentTimeRange.value && commentTimeRange.value.length === 2) {
    const begin = commentTimeRange.value[0]
    const endDate = String(commentTimeRange.value[1]).substring(0, 10)
    q.beginTime = begin
    q.endTime = endDate + ' 23:59:59'
  } else {
    q.beginTime = undefined
    q.endTime = undefined
  }
  return q
}

function openComments(userRow) {
  commentDialog.userId = userRow.id
  commentDialog.username = userRow.username || ('用户#' + userRow.id)
  commentDialog.query.content = undefined
  commentTimeRange.value = []
  commentDialog.open = true
  getComments()
}

async function getComments() {
  commentDialog.loading = true
  try {
    const res = await listComments(buildCommentQuery())
    commentDialog.list = res?.rows || res?.data || res || []
  } finally {
    commentDialog.loading = false
  }
}

function resetComments() {
  commentDialog.query.content = undefined
  commentTimeRange.value = []
  getComments()
}

/** 导出（每行=评论） */

/** 导出（每行=评论） */
async function handleExportComments() {
  try {
    const q = buildUserQuery()
    if (!q) return

    const data = await exportRoomUserComments(q)

    // ✅ 强制保证是 Blob
    const blob = data instanceof Blob
      ? data
      : new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

    console.log('[export-comments] blob.size =', blob.size)

    if (!blob.size) {
      ElMessage.error('导出失败：返回 Blob 为空（size=0），请检查后端是否真正写入 response')
      return
    }

    saveAs(
      blob,
      `直播间评论_${roomName || q.roomId}_${new Date().toISOString().slice(0, 10)}.xlsx`
    )
  } catch (e) {
    console.error(e)
    ElMessage.error('导出失败：请检查导出接口 / responseType 是否为 blob')
  }
}



/** ===== UI helpers ===== */
function statusText(v) {
  const hit = statusOptions.find(s => s.value === v)
  return hit ? hit.label : '未知'
}
function badgeClass(v) {
  if (v === 0) return 'b0'
  if (v === 1) return 'b1'
  if (v === 2) return 'b2'
  if (v === 3) return 'b3'
  return 'bX'
}
function statusBgClass(v) {
  if (v === 0) return 'bg0'
  if (v === 1) return 'bg1'
  if (v === 2) return 'bg2'
  if (v === 3) return 'bg3'
  return 'bgX'
}

/** "2026-01-09T19:03:58" / "2026-01-09 19:03:58" -> "01-09 19:03" */
function formatDateTime(v) {
  if (!v) return '-'
  const s = String(v).replace('T', ' ').replace(/-/g, '/')
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return String(v)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${mm}-${dd} ${hh}:${mi}`
}
</script>

<style scoped>
.mb10 {
  margin-bottom: 10px;
}

/* 顶部栏 */
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.title {
  font-size: 14px;
}

.title .label {
  color: var(--el-text-color-secondary);
}

.title .value {
  font-weight: 700;
  color: var(--el-text-color-primary);
}

/* 筛选更紧凑 */
.filter-form :deep(.el-form-item) {
  margin-bottom: 10px;
}

/* 轻分段控件 */
.seg {
  display: inline-flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.seg-btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--el-border-color);
  background: var(--el-fill-color-blank);
  color: var(--el-text-color-regular);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
  transition: all .15s ease;
}

.seg-btn:hover {
  transform: translateY(-1px);
}

.seg-btn.active {
  background: rgba(120, 120, 120, 0.12);
  border-color: var(--el-border-color);
  box-shadow: 0 0 0 3px rgba(120, 120, 120, 0.12);
  color: var(--el-text-color-primary);
  font-weight: 800;
}

/* 马卡龙底色（非常浅，暗色模式也不刺眼） */
.seg-btn.s0 {
  background: rgba(170, 205, 255, 0.22);
}

.seg-btn.s1 {
  background: rgba(255, 212, 165, 0.22);
}

.seg-btn.s2 {
  background: rgba(175, 245, 205, 0.22);
}

.seg-btn.s3 {
  background: rgba(255, 192, 205, 0.22);
}

.grid {
  padding-top: 4px;
}

/* 卡片主体 */
.u-card {
  border-radius: 16px;
  padding: 12px 12px 10px;
  margin-bottom: 12px;
  border: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color);
  cursor: pointer;
  transition: transform .15s ease, box-shadow .15s ease;
}

.u-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--el-box-shadow-light);
}

/* 卡片背景：浅渐变 */
.bg0 {
  background: linear-gradient(135deg, rgba(170, 205, 255, .26), rgba(255, 255, 255, 0));
}

.bg1 {
  background: linear-gradient(135deg, rgba(255, 212, 165, .26), rgba(255, 255, 255, 0));
}

.bg2 {
  background: linear-gradient(135deg, rgba(175, 245, 205, .26), rgba(255, 255, 255, 0));
}

.bg3 {
  background: linear-gradient(135deg, rgba(255, 192, 205, .26), rgba(255, 255, 255, 0));
}

.bgX {
  background: linear-gradient(135deg, rgba(200, 200, 200, .16), rgba(255, 255, 255, 0));
}

/* 顶部：名字 + badge */
.u-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.u-name {
  font-weight: 800;
  font-size: 14px;
  color: var(--el-text-color-primary);
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* badge：更克制 */
.u-badge {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid transparent;
  white-space: nowrap;
  color: var(--el-text-color-primary);
  background: rgba(255, 255, 255, 0.55);
}

.b0 {
  border-color: rgba(120, 170, 255, .55);
}

.b1 {
  border-color: rgba(255, 180, 90, .55);
}

.b2 {
  border-color: rgba(120, 220, 155, .55);
}

.b3 {
  border-color: rgba(255, 140, 160, .55);
}

.bX {
  border-color: rgba(160, 160, 160, .45);
}

/* 中部：时间 + 操作 */
.u-mid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.u-meta {
  flex: 1;
  min-width: 0;
  display: inline-flex;
  gap: 6px;
  align-items: baseline;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.u-meta-k {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.u-meta-v {
  color: var(--el-text-color-primary);
  font-size: 12px;
  font-weight: 700;
}

.u-actions {
  flex-shrink: 0;
}

/* 底部：状态下拉 */
.u-bottom {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
  opacity: .95;
}

.u-bottom:hover {
  opacity: 1;
}

/* ===== 加载更多（更精致） ===== */
.load-more {
  position: sticky;
  bottom: 10px;
  z-index: 5;
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

.lm-inner {
  width: min(720px, 100%);
  border: 1px solid var(--el-border-color-lighter);
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 12px 14px;
  box-shadow: var(--el-box-shadow-light);
}

:global(html.dark) .lm-inner,
:global(.dark) .lm-inner {
  background: rgba(20, 20, 20, 0.55);
}

.lm-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.lm-text {
  font-size: 13px;
  color: var(--el-text-color-regular);
}

.lm-text b {
  color: var(--el-text-color-primary);
  font-weight: 800;
}

.lm-sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
}

.lm-progress {
  margin-bottom: 10px;
  opacity: 0.95;
}

.lm-btn {
  width: 100%;
  border-radius: 12px;
  font-weight: 800;
  letter-spacing: 0.5px;
  border: none;
  color: #fff;
  background: linear-gradient(135deg, #4f8cff, #22c55e);
  box-shadow: 0 10px 22px rgba(79, 140, 255, 0.25);
  transition: transform .15s ease, box-shadow .15s ease, filter .15s ease;
}

.lm-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(79, 140, 255, 0.30);
  filter: brightness(1.02);
}

.lm-btn:active {
  transform: translateY(0);
  box-shadow: 0 8px 18px rgba(79, 140, 255, 0.22);
}

.lm-end {
  text-align: center;
  padding: 10px 0 2px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
