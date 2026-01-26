<template>
    <div class="app-container">
        <!-- 顶部：负责人 + 筛选 -->
        <el-card shadow="never" class="mb12 card">
            <template #header>
                <div class="card-header">
                    <div class="title">
                        <el-icon>
                            <Collection />
                        </el-icon>
                        <span>负责人 - 直播间</span>
                    </div>

                    <div class="hint">
                        当前负责人：<b>{{ ownerName }}</b>
                        <el-tag v-if="ownerId" class="ml8" type="info" effect="plain">ID：{{ ownerId }}</el-tag>
                    </div>
                </div>
            </template>

            <el-form :model="query" :inline="true" label-width="90px" class="query-form">
                <el-form-item label="直播间" prop="roomName">
                    <el-input v-model="query.roomName" placeholder="模糊搜索直播间" clearable style="width: 260px"
                        @keyup.enter="handleQuery" />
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

        <!-- 主表：直播间列表 -->
        <el-card shadow="never" class="card">
            <el-table v-loading="loading" :data="list" border stripe highlight-current-row>
                <el-table-column label="直播间名称" prop="roomName" min-width="260" show-overflow-tooltip />
                <el-table-column label="上报场次" prop="sessionCount" width="120" align="center" />
                <el-table-column label="最近上报时间" prop="lastReportTime" width="180" align="center" />

                <el-table-column label="成交金额" prop="gmvAmountTotal" width="120" align="right" />
                <el-table-column label="成交件数" prop="dealItemCntTotal" width="110" align="center" />
                <el-table-column label="成交人数" prop="dealUserCntTotal" width="110" align="center" />
                <el-table-column label="退款金额" prop="refundAmountTotal" width="120" align="right" />

                <el-table-column label="曝光" prop="exposureCntTotal" width="110" align="center" />
                <el-table-column label="观看" prop="viewerCntTotal" width="110" align="center" />
                <el-table-column label="新增粉丝" prop="newFansCntTotal" width="110" align="center" />
                <el-table-column label="千川消耗" prop="qianchuanCostTotal" width="110" align="right" />

                <el-table-column label="操作" width="120" fixed="right" align="center">
                    <template #default="scope">
                        <el-button type="primary" link icon="View" @click="openReports(scope.row)">
                            查看明细
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="pager">
                <pagination v-show="total > 0" :total="total" v-model:page="query.pageNum"
                    v-model:limit="query.pageSize" @pagination="getList" />
            </div>
        </el-card>

        <!-- 抽屉：明细（ownerId + roomId） -->
        <el-drawer v-model="drawer.open" size="78%" :with-header="false" destroy-on-close>
            <div class="drawer-wrap">
                <div class="drawer-header">
                    <div class="drawer-title">
                        <el-icon>
                            <List />
                        </el-icon>
                        <span>负责人上报明细</span>
                    </div>
                    <div class="drawer-sub">
                        <div>负责人：<b>{{ ownerName }}</b></div>
                        <div>
                            直播间：<b>{{ drawer.roomName }}</b>
                            <el-tag v-if="drawer.roomId" class="ml8" type="info" effect="plain">roomId：{{ drawer.roomId
                            }}</el-tag>
                        </div>
                    </div>
                </div>

                <el-card shadow="never" class="mb12 card">
                    <el-form :model="reportQuery" :inline="true" label-width="90px">
                        <el-form-item label="roomId">
                            <el-input v-model="reportQuery.roomId"
                                placeholder="模糊搜索 platformSessionRoomId / roomId（看后端字段）" clearable style="width: 260px"
                                @keyup.enter="handleReportQuery" />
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
                        <el-table-column label="platformSessionRoomId" prop="platformSessionRoomId" min-width="180"
                            show-overflow-tooltip />
                        <el-table-column label="开播时间" prop="startTime" width="180" align="center" />

                        <el-table-column label="本次上报时间" prop="reportTime" width="180" align="center" />
                        <el-table-column label="上次上报时间" prop="lastReportTime" width="180" align="center" />
                        <el-table-column label="差值(分钟)" prop="diffMinutes" width="110" align="center" />

                        <el-table-column label="成交金额" prop="gmvAmount" width="120" align="right" />
                        <el-table-column label="成交件数" prop="dealItemCnt" width="110" align="center" />
                        <el-table-column label="成交人数" prop="dealUserCnt" width="110" align="center" />
                        <el-table-column label="退款金额" prop="refundAmount" width="120" align="right" />

                        <el-table-column label="曝光" prop="exposureCnt" width="110" align="center" />
                        <el-table-column label="观看" prop="viewerCnt" width="110" align="center" />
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

<script setup name="LiveLiveOwnerRooms">
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { pageOwnerRooms, pageOwnerRoomReports } from '@/api/liveLive'
import { Collection, List } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// ✅ 你的跳转方式：params.ownerId + query.ownerName
const ownerId = computed(() => route.params.ownerId)
const ownerName = computed(() => route.query.ownerName || '')

// ========== 主表（直播间列表） ==========
const loading = ref(false)
const list = ref([])
const total = ref(0)

const query = reactive({
    pageNum: 1,
    pageSize: 10,
    roomName: undefined,
    beginTime: undefined,
    endTime: undefined
})
const timeRange = ref([])

function buildQuery() {
    const q = { ...query, ownerId: ownerId.value }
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
    if (!ownerId.value) return
    loading.value = true
    try {
        const res = await pageOwnerRooms(buildQuery())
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
    query.roomName = undefined
    timeRange.value = []
    handleQuery()
}

function goBack() {
    router.back()
}

// ownerId 变化自动刷新（含首次进入）
watch(ownerId, () => {
    query.pageNum = 1
    getList()
}, { immediate: true })

// ========== 抽屉明细（ownerId + roomId） ==========
const drawer = reactive({
    open: false,
    roomId: undefined, // ✅ 用于查询（后端 SQL 是 s.room_id = #{roomId}）
    roomName: ''       // ✅ 展示用
})

const reportLoading = ref(false)
const reportList = ref([])
const reportTotal = ref(0)

const reportQuery = reactive({
    pageNum: 1,
    pageSize: 10,
    // 这里的 roomId 是“模糊搜索”的字段（如果后端支持）
    roomId: undefined,
    beginTime: undefined,
    endTime: undefined
})
const reportTimeRange = ref([])

function buildReportQuery() {
    const q = {
        ...reportQuery,
        ownerId: ownerId.value,
        roomId: drawer.roomId // ✅ 必传：用于后端 s.room_id = #{roomId}
    }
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
    if (!ownerId.value || !drawer.roomId) return
    reportLoading.value = true
    try {
        const res = await pageOwnerRoomReports(buildReportQuery())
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
    reportQuery.roomId = undefined
    reportTimeRange.value = []
    handleReportQuery()
}

function openReports(row) {
    // row 必须有 roomId（后端 ownerRoomPage 已 select rm.id as roomId）
    drawer.roomId = row.roomId
    drawer.roomName = row.roomName
    drawer.open = true

    reportQuery.pageNum = 1
    reportQuery.roomId = undefined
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

.query-form {
    margin-bottom: 6px;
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
}

.ml8 {
    margin-left: 8px;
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
