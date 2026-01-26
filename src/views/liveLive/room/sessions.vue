<template>
    <div class="app-container">
        <!-- 顶部：每场直播筛选 -->
        <el-card shadow="never" class="mb12 card">
            <template #header>
                <div class="card-header">
                    <div class="title">
                        <el-icon>
                            <Tickets />
                        </el-icon>
                        <span>每场直播</span>
                    </div>
                    <div class="hint">
                        <div>当前直播间：<b>{{ roomName }}</b></div>
                        <div v-if="roomId">roomId：<b>{{ roomId }}</b></div>
                    </div>
                </div>
            </template>

            <el-form :model="query" :inline="true" label-width="90px">
                <el-form-item label="场次ID">
                    <el-input v-model="query.platformSessionRoomId" placeholder="模糊搜索 平台场次ID（platformSessionRoomId）"
                        clearable style="width: 320px" @keyup.enter="handleQuery" />
                </el-form-item>

                <el-form-item label="时间范围">
                    <el-date-picker v-model="timeRange" type="daterange" range-separator="至" start-placeholder="开始日期"
                        end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss" style="width: 380px" />
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                    <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                    <el-button icon="Back" @click="goBack">返回</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 主表：每场直播列表 -->
        <el-card shadow="never" class="card">
            <el-table v-loading="loading" :data="list" border stripe highlight-current-row>
                <el-table-column label="平台场次ID" prop="platformSessionRoomId" min-width="220" show-overflow-tooltip />
                <el-table-column label="开播时间" prop="startTime" width="180" align="center" />
                <el-table-column label="负责人数量" prop="ownerCount" width="120" align="center" />
                <el-table-column label="最近上报时间" prop="lastReportTime" width="180" align="center" />
                <el-table-column label="操作" width="160" fixed="right" align="center">
                    <template #default="scope">
                        <el-button type="primary" link icon="View" @click="openReports(scope.row)">查看明细</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="pager">
                <pagination v-show="total > 0" :total="total" v-model:page="query.pageNum"
                    v-model:limit="query.pageSize" @pagination="getList" />
            </div>
        </el-card>

        <!-- 抽屉：上报明细（原 reports.vue） -->
        <el-drawer v-model="drawer.open" size="78%" :with-header="false" destroy-on-close>
            <div class="drawer-wrap">
                <div class="drawer-header">
                    <div class="drawer-title">
                        <el-icon>
                            <Document />
                        </el-icon>
                        <span>上报明细</span>
                    </div>

                    <div class="drawer-sub">
                        <div>直播间：<b>{{ roomName }}</b></div>
                        <div>roomId：<b>{{ roomId }}</b></div>
                        <div>平台场次ID：<b>{{ drawer.platformSessionRoomId }}</b></div>
                    </div>
                </div>

                <el-card shadow="never" class="mb12 card">
                    <el-form :model="reportQuery" :inline="true" label-width="90px">
                        <el-form-item label="负责人">
                            <el-input v-model="reportQuery.ownerName" placeholder="模糊搜索负责人" clearable
                                style="width: 260px" @keyup.enter="handleReportQuery" />
                        </el-form-item>

                        <el-form-item label="时间范围">
                            <el-date-picker v-model="reportTimeRange" type="daterange" range-separator="至"
                                start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss"
                                style="width: 380px" />
                        </el-form-item>

                        <el-form-item>
                            <el-button type="primary" icon="Search" @click="handleReportQuery">搜索</el-button>
                            <el-button icon="Refresh" @click="resetReportQuery">重置</el-button>
                            <el-button icon="Close" @click="drawer.open = false">关闭</el-button>
                        </el-form-item>
                    </el-form>
                </el-card>

                <el-card shadow="never" class="card">
                    <el-table v-loading="reportLoading" :data="reportList" border stripe highlight-current-row>
                        <el-table-column label="负责人" prop="ownerName" width="140" show-overflow-tooltip />
                        <el-table-column label="本次上报时间" prop="reportTime" width="180" align="center" />
                        <el-table-column label="上次上报时间" prop="lastReportTime" width="180" align="center" />
                        <el-table-column label="差值(分钟)" prop="diffMinutes" width="110" align="center" />

                        <el-table-column label="成交金额" prop="gmvAmount" width="120" align="right" />
                        <el-table-column label="成交件数" prop="dealItemCnt" width="110" align="center" />
                        <el-table-column label="成交人数" prop="dealUserCnt" width="110" align="center" />
                        <el-table-column label="退款金额" prop="refundAmount" width="120" align="right" />

                        <el-table-column label="曝光次数" prop="exposureCnt" width="110" align="center" />
                        <el-table-column label="累计观看" prop="viewerCnt" width="110" align="center" />
                        <el-table-column label="新增粉丝" prop="newFansCnt" width="110" align="center" />
                        <el-table-column label="千川消耗" prop="qianchuanCost" width="110" align="right" />

                        <el-table-column label="曝光-观看率" prop="exposureWatchRate" width="120" align="center" />
                        <el-table-column label="观看-关注率" prop="watchFollowRate" width="120" align="center" />
                    </el-table>

                    <div class="pager">
                        <pagination v-show="reportTotal > 0" :total="reportTotal" v-model:page="reportQuery.pageNum"
                            v-model:limit="reportQuery.pageSize" @pagination="getReportList" />
                    </div>
                </el-card>
            </div>
        </el-drawer>
    </div>
</template>

<script setup name="LiveLiveRoomSessions">
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { pageRoomSessions, pageSessionReports } from '@/api/liveLive'
import { Tickets, Document } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// ✅ 适配你的跳转：name + params + query
const roomId = computed(() => route.params.roomId)

const roomName = computed(() => route.query.roomName || '') // 来自 query（展示用）

// ========== 主表：每场直播列表 ==========
const loading = ref(false)
const list = ref([])
const total = ref(0)

const query = reactive({
    pageNum: 1,
    pageSize: 10,
    platformSessionRoomId: undefined, // 用于搜索平台场次ID（如果后端 req 支持这个字段）
    beginTime: undefined,
    endTime: undefined
})
const timeRange = ref([])

function buildQuery() {
    const q = { ...query, roomId: roomId.value }

    if (timeRange.value?.length === 2) {
        q.beginTime = timeRange.value[0]
        q.endTime = timeRange.value[1]
    } else {
        q.beginTime = undefined
        q.endTime = undefined
    }

    return q
}

async function getList() {
    if (!roomId.value) return
    loading.value = true
    try {
        const res = await pageRoomSessions(buildQuery())
        list.value = res?.rows || []
        total.value = res?.total || 0
    } finally {
        loading.value = false
    }
}

function handleQuery() {
    query.pageNum = 1
    getList()
}

function resetQuery() {
    query.platformSessionRoomId = undefined
    timeRange.value = []
    handleQuery()
}

function goBack() {
    router.back()
}

// roomId 变化自动刷新
watch(roomId, () => {
    query.pageNum = 1
    getList()
}, { immediate: true })

// ========== 抽屉：上报明细 ==========
const drawer = reactive({
    open: false,
    sessionId: '',
    platformSessionRoomId: ''
})

const reportLoading = ref(false)
const reportList = ref([])
const reportTotal = ref(0)

const reportQuery = reactive({
    pageNum: 1,
    pageSize: 10,
    ownerName: undefined,
    beginTime: undefined,
    endTime: undefined
})
const reportTimeRange = ref([])

function buildReportQuery() {
    const q = { ...reportQuery, sessionId: drawer.sessionId }

    if (reportTimeRange.value?.length === 2) {
        q.beginTime = reportTimeRange.value[0]
        q.endTime = reportTimeRange.value[1]
    } else {
        q.beginTime = undefined
        q.endTime = undefined
    }

    return q
}

async function getReportList() {
    if (!drawer.sessionId) return
    reportLoading.value = true
    try {
        const res = await pageSessionReports(buildReportQuery())
        reportList.value = res?.rows || []
        reportTotal.value = res?.total || 0
    } finally {
        reportLoading.value = false
    }
}

function handleReportQuery() {
    reportQuery.pageNum = 1
    getReportList()
}

function resetReportQuery() {
    reportQuery.ownerName = undefined
    reportTimeRange.value = []
    handleReportQuery()
}

function openReports(row) {
    // ✅ 注意：明细接口是按 sessionId 查（不是 roomId）
    drawer.sessionId = String(row.sessionId || '')
    drawer.platformSessionRoomId = row.platformSessionRoomId || ''
    drawer.open = true

    reportQuery.pageNum = 1
    reportQuery.ownerName = undefined
    reportTimeRange.value = []

    getReportList()
}
</script>

<style scoped>
.mb12 {
    margin-bottom: 12px;
}

.card {
    border-radius: 10px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
}

.title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 800;
    font-size: 16px;
}

.hint {
    color: var(--el-text-color-secondary);
    font-size: 12px;
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
}

.pager {
    margin-top: 12px;
    display: flex;
    justify-content: flex-end;
}

.drawer-wrap {
    padding: 12px;
}

.drawer-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
}

.drawer-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 800;
    font-size: 16px;
}

.drawer-sub {
    color: var(--el-text-color-secondary);
    font-size: 12px;
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
}
</style>
