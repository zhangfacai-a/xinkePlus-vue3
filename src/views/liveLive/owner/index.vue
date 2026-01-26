<template>
    <div class="app-container">
        <el-card shadow="never" class="mb12 card">
            <template #header>
                <div class="card-header">
                    <div class="title">
                        <el-icon>
                            <User />
                        </el-icon>
                        <span>负责人维度</span>
                    </div>
                    <div class="hint">负责人唯一不重名，点击进入查看其参与的直播间</div>
                </div>
            </template>

            <el-form :model="query" :inline="true" label-width="90px" class="query-form">
                <el-form-item label="负责人" prop="ownerName">
                    <el-input v-model="query.ownerName" placeholder="模糊搜索负责人" clearable style="width: 260px"
                        @keyup.enter="handleQuery" />
                </el-form-item>

                <el-form-item label="时间范围">
                    <el-date-picker v-model="timeRange" type="daterange" range-separator="至" start-placeholder="开始日期"
                        end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss" style="width: 380px" />
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                    <el-button icon="Refresh" @click="resetQuery">重置</el-button>
                    <el-button type="success" icon="Download" @click="handleExport">导出</el-button>
                </el-form-item>
            </el-form>

            <div class="stats">
                <el-tag type="info" effect="plain">总数：{{ total }}</el-tag>
                <el-tag type="success" effect="plain">当前页：{{ query.pageNum }}</el-tag>
                <el-tag type="warning" effect="plain">每页：{{ query.pageSize }}</el-tag>
            </div>
        </el-card>

        <el-card shadow="never" class="card">
            <el-table v-loading="loading" :data="list" border stripe highlight-current-row>
                <el-table-column label="负责人" prop="ownerName" min-width="180" show-overflow-tooltip />
                <el-table-column label="参与直播间数" prop="roomCount" width="140" align="center" />
                <el-table-column label="上报场次( roomId )" prop="sessionCount" width="160" align="center" />
                <el-table-column label="最近上报时间" prop="lastReportTime" width="180" align="center" />
                <el-table-column label="操作" width="160" fixed="right" align="center">
                    <template #default="scope">
                        <el-button type="primary" link icon="View" @click="goRooms(scope.row)">
                            查看直播间
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="pager">
                <pagination v-show="total > 0" :total="total" v-model:page="query.pageNum"
                    v-model:limit="query.pageSize" @pagination="getList" />
            </div>
        </el-card>
    </div>
</template>

<script setup name="LiveLiveOwnerIndex">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { parseTime } from '@/utils/ruoyi'
import { pageOwners, exportOwners } from '@/api/liveLive'
import { User } from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)
const list = ref([])
const total = ref(0)

const query = reactive({
    pageNum: 1,
    pageSize: 10,
    ownerName: undefined,
    beginTime: undefined,
    endTime: undefined
})
const timeRange = ref([])

function buildQuery() {
    const q = { ...query }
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
    loading.value = true
    try {
        const res = await pageOwners(buildQuery())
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
    query.ownerName = undefined
    timeRange.value = []
    handleQuery()
}


function goRooms(row) {
    router.push({
        name: 'LiveLiveOwnerRooms',
        params: { ownerId: String(row.ownerId) },
        query: { ownerName: row.ownerName || '' }
    })
}


// ======== 导出：API Blob ========
function saveBlob(blob, filename) {
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
}
async function blobToText(blob) {
    return await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsText(blob)
    })
}

async function handleExport() {
    try {
        const blob = await exportOwners(buildQuery())
        if (!(blob instanceof Blob) || !blob.size) {
            return ElMessage.error('导出失败：返回文件为空')
        }
        if (blob.type && blob.type.includes('application/json')) {
            const txt = await blobToText(blob)
            return ElMessage.error(`导出失败：${txt}`)
        }
        const fileName = `负责人维度_${parseTime(new Date(), '{y}{m}{d}{h}{i}{s}')}.xlsx`
        saveBlob(blob, fileName)
    } catch (e) {
        console.error(e)
        ElMessage.error('导出失败：请检查后端导出接口与 responseType=blob')
    }
}

onMounted(getList)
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
}

.query-form {
    margin-bottom: 8px;
}

.stats {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    padding-top: 6px;
}

.pager {
    margin-top: 12px;
    display: flex;
    justify-content: flex-end;
}
</style>
