<template>
    <div class="app-container">
        <el-card shadow="never" class="mb10">
            <div class="topbar">
                <div>
                    <div class="t1">直播间用户</div>
                    <div class="t2">
                        店铺：{{ route.query.shopName || '-' }}
                        <span class="sep">|</span>
                        room_key：{{ route.query.roomKey || '-' }}
                    </div>
                </div>
                <div class="topbar-right">
                    <!-- ✅ 下载按钮：按当前筛选条件导出 -->
                    <el-button type="primary" icon="Download" :loading="exporting" @click="download">
                        下载
                    </el-button>

                    <!-- 返回：建议用 back()，避免父菜单路径变化导致 404 -->
                    <el-button icon="Back" @click="back">返回</el-button>
                </div>
            </div>
        </el-card>

        <el-card shadow="never" class="mb10">
            <el-form :model="query" :inline="true" label-width="92px">
                <el-form-item label="昵称">
                    <el-input v-model="query.nickname" placeholder="模糊搜索昵称" clearable style="width: 220px"
                        @keyup.enter="load" />
                </el-form-item>

                <el-form-item label="状态">
                    <el-select v-model="query.followStatus" clearable placeholder="全部" style="width: 160px"
                        @change="load">
                        <el-option v-for="s in statusOptions" :key="s.value" :label="s.label" :value="s.value" />
                    </el-select>
                </el-form-item>

                <!-- ✅ 时间范围（relationUpdateTime） -->
                <el-form-item label="更新时间">
                    <el-date-picker v-model="query.relationUpdateTimeRange" type="datetimerange" range-separator="至"
                        start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD HH:mm:ss"
                        format="YYYY-MM-DD HH:mm:ss" style="width: 360px" @change="onTimeRangeChange" />
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" icon="Search" @click="load">搜索</el-button>
                    <el-button icon="Refresh" @click="reset">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card shadow="never">
            <el-table v-loading="loading" :data="list">
                <el-table-column label="ID" prop="userId" />
                <el-table-column label="昵称" min-width="220" show-overflow-tooltip>
                    <template #default="{ row }">
                        <div class="nick-cell">
                            <span class="nick-text">{{ row.nickname || '-' }}</span>

                            <!-- 复制 secUid -->
                            <el-button size="small" type="primary" text icon="CopyDocument" @click="copySecUid(row)">
                                复制
                            </el-button>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column label="观看时长(秒)" prop="lastWatchTime" />

                <!-- ✅ 点击切换相反：仅前端显示切换（不落库） -->
                <el-table-column label="关注TA" prop="isFollower">
                    <template #default="{ row }">
                        <el-tag size="small" class="clickable-tag" :type="row.isFollower ? 'success' : 'info'">
                            <!--   @click="toggleFollower(row)"> -->
                            {{ row.isFollower ? '是' : '否' }}
                        </el-tag>
                    </template>
                </el-table-column>

                <!-- ✅ 点击切换相反：仅前端显示切换（不落库） -->
                <el-table-column label="TA关注主播" prop="isFollowing">
                    <template #default="{ row }">
                        <el-tag size="small" class="clickable-tag" :type="row.isFollowing ? 'success' : 'info'">
                            <!-- @click="toggleFollowing(row)"> -->
                            {{ row.isFollowing ? '是' : '否' }}
                        </el-tag>
                    </template>
                </el-table-column>

                <!-- ✅ 负责人（手填） -->
                <el-table-column label="负责人">
                    <template #default="{ row }">
                        <el-input v-model="row.ownerName" size="small" placeholder="负责人"
                            @blur="() => saveBiz(row, false)" />
                    </template>
                </el-table-column>

                <!-- ✅ 状态（手填） -->
                <el-table-column label="状态">
                    <template #default="{ row }">
                        <el-select v-model="row.followStatus" size="small" style="width: 120px"
                            @change="() => onStatusChange(row)">
                            <el-option v-for="s in statusOptions" :key="s.value" :label="s.label" :value="s.value" />
                        </el-select>
                    </template>
                </el-table-column>

                <!-- ✅ 订单号（已下单必填） -->
                <el-table-column label="订单号">
                    <template #default="{ row }">
                        <el-input v-model="row.orderNo" size="small" placeholder="已下单时必填"
                            :disabled="row.followStatus !== 2" @blur="() => saveBiz(row, true)" />
                    </template>
                </el-table-column>
            </el-table>

            <pagination v-show="total > 0" :total="total" v-model:page="query.pageNum" v-model:limit="query.pageSize"
                @pagination="load" />
        </el-card>

        <!-- 用户详情弹窗（可选） -->
        <el-dialog v-model="detail.open" title="用户信息" width="760px" append-to-body>
            <el-descriptions :column="2" border>
                <el-descriptions-item label="userId">{{ detail.data.userId }}</el-descriptions-item>
                <el-descriptions-item label="sec_uid">{{ detail.data.secUid }}</el-descriptions-item>
                <el-descriptions-item label="昵称">{{ detail.data.nickname }}</el-descriptions-item>
                <el-descriptions-item label="负责人">{{ detail.data.ownerName }}</el-descriptions-item>
                <el-descriptions-item label="状态">{{ statusText(detail.data.followStatus) }}</el-descriptions-item>
                <el-descriptions-item label="订单号">{{ detail.data.orderNo }}</el-descriptions-item>
                <el-descriptions-item label="最近观看(秒)">{{ detail.data.lastWatchTime }}</el-descriptions-item>
                <el-descriptions-item label="最近出现">{{ detail.data.lastSeenTime }}</el-descriptions-item>
            </el-descriptions>

            <template #footer>
                <el-button @click="detail.open = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { pageRoomUsers, updateUserBiz, getUserDetail, exportRoomUsers } from '@/api/roomUser'

const route = useRoute()
const router = useRouter()

/** 菜单路由地址是 room/:roomId/users2，所以这里用 params.roomId */
const roomId = computed(() => Number(route.params.roomId))

const loading = ref(false)
const exporting = ref(false)
const list = ref([])
const total = ref(0)

/** followStatus：0未跟单 1跟单 2已下单 3未回复 */
const statusOptions = [
    { value: 0, label: '未跟单' },
    { value: 1, label: '跟单中' },
    { value: 2, label: '已下单' },
    { value: 3, label: '未回复' }
]

/** 查询参数：新增 relationUpdateTimeRange */
const query = reactive({
    pageNum: 1,
    pageSize: 10,
    nickname: undefined,
    followStatus: undefined,

    // ✅ 时间范围选择器（前端字段，提交前转成 begin/end）
    relationUpdateTimeRange: undefined, // [start, end]
    relationUpdateTimeBegin: undefined,
    relationUpdateTimeEnd: undefined
})
async function copySecUid(row) {
    const text = String(row?.secUid || '').trim()
    if (!text) {
        ElMessage.warning('没有可复制的内容')
        return
    }

    try {
        // 现代浏览器
        if (navigator?.clipboard?.writeText) {
            await navigator.clipboard.writeText(text)
            ElMessage.success('已复制到剪贴板')
            return
        }

        // 兼容降级：execCommand
        const input = document.createElement('textarea')
        input.value = text
        input.setAttribute('readonly', 'readonly')
        input.style.position = 'absolute'
        input.style.left = '-9999px'
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
        ElMessage.success('已复制到剪贴板')
    } catch (e) {
        console.error(e)
        ElMessage.error('复制失败，请手动复制')
    }
}

function reset() {
    query.pageNum = 1
    query.nickname = undefined
    query.followStatus = undefined

    query.relationUpdateTimeRange = undefined
    query.relationUpdateTimeBegin = undefined
    query.relationUpdateTimeEnd = undefined

    load()
}

/** 返回：用浏览器历史返回，避免父菜单 path 变化导致 404 */
function back() {
    router.back()
}

/** 时间范围变化：同步 begin/end（后端用） */
function onTimeRangeChange(v) {
    if (!v || v.length !== 2) {
        query.relationUpdateTimeBegin = undefined
        query.relationUpdateTimeEnd = undefined
        return
    }
    query.relationUpdateTimeBegin = v[0]
    query.relationUpdateTimeEnd = v[1]
}

/** 组装请求参数（列表/导出复用） */
function buildParams({ withPage } = { withPage: true }) {
    const params = {
        nickname: query.nickname,
        followStatus: query.followStatus,
        relationUpdateTimeBegin: query.relationUpdateTimeBegin,
        relationUpdateTimeEnd: query.relationUpdateTimeEnd
    }
    if (withPage) {
        params.pageNum = query.pageNum
        params.pageSize = query.pageSize
    }
    return params
}

/** 加载用户分页 */
async function load() {
    if (!roomId.value || Number.isNaN(roomId.value)) {
        ElMessage.error('roomId 不正确，请从直播间列表进入')
        back()
        return
    }

    loading.value = true
    try {
        const res = await pageRoomUsers(roomId.value, buildParams({ withPage: true }))
        list.value = res?.rows || []
        total.value = res?.total || 0

        // 【兼容】如果后端返回字段不是 followStatus，而是 status，这里兜底映射一次
        list.value.forEach((r) => {
            if (r.followStatus === undefined && r.status !== undefined) {
                r.followStatus = r.status
            }
        })
    } finally {
        loading.value = false
    }
}

/** ✅ 下载导出：按筛选条件导出 */
async function download() {
    if (!roomId.value || Number.isNaN(roomId.value)) {
        ElMessage.error('roomId 不正确')
        return
    }

    exporting.value = true
    try {
        const blob = await exportRoomUsers(roomId.value, buildParams({ withPage: false }))
        saveBlobAsFile(blob, `直播间用户_${roomId.value}.xlsx`)
        ElMessage.success('已开始下载')
    } catch (e) {
        console.error(e)
        ElMessage.error('下载失败（请确认后端导出接口已上线）')
    } finally {
        exporting.value = false
    }
}

/** 保存 blob 为文件（不依赖额外库） */
function saveBlobAsFile(blobResp, filename) {
    // axios 返回有时是 {data: Blob}，有时直接是 Blob，这里兼容一下
    const blob = blobResp?.data instanceof Blob ? blobResp.data : blobResp
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
}

/** 状态切换：已下单必须订单号 */
async function onStatusChange(row) {
    if (row.followStatus === 2 && !String(row.orderNo || '').trim()) {
        ElMessage.warning('状态为“已下单”时必须填写订单号')
        return
    }
    await saveBiz(row, true)
}

/**
 * 保存负责人/状态/订单号（系统手填）
 * requireOrderCheck=true 时：严格校验“已下单必须订单号”
 */
async function saveBiz(row, requireOrderCheck) {
    if (requireOrderCheck && row.followStatus === 2 && !String(row.orderNo || '').trim()) {
        ElMessage.error('已下单必须填写订单号')
        return
    }

    const userId = row.userId || row.id
    if (!userId) {
        ElMessage.error('userId 缺失，无法保存')
        return
    }

    try {
        await updateUserBiz(roomId.value, userId, {
            ownerName: row.ownerName || null,
            followStatus: row.followStatus,
            orderNo: row.followStatus === 2 ? (row.orderNo || null) : null
        })
        ElMessage.success('保存成功')
    } catch (e) {
        console.error(e)
        ElMessage.error('保存失败（请确认后端 PUT 接口）')
        load()
    }
}

/** ✅ “关注TA”点击切换相反：仅前端显示，不落库 */
function toggleFollower(row) {
    row.isFollower = !row.isFollower
}

/** ✅ “TA关注主播”点击切换相反：仅前端显示，不落库 */
function toggleFollowing(row) {
    row.isFollowing = !row.isFollowing
}

/** 用户详情（可选） */
const detail = reactive({
    open: false,
    data: {}
})

async function openDetail(row) {
    const userId = row.userId || row.id
    try {
        const res = await getUserDetail(roomId.value, userId)
        detail.data = res?.data || res || row
    } catch {
        detail.data = row
    }

    if (detail.data.followStatus === undefined && detail.data.status !== undefined) {
        detail.data.followStatus = detail.data.status
    }

    detail.open = true
}

function statusText(v) {
    const hit = statusOptions.find((x) => x.value === v)
    return hit ? hit.label : '-'
}

onMounted(load)
</script>

<style scoped>
.mb10 {
    margin-bottom: 10px;
}

.topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
}

.topbar-right {
    display: flex;
    gap: 10px;
    align-items: center;
}

.t1 {
    font-size: 18px;
    font-weight: 800;
}

.t2 {
    margin-top: 2px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.sep {
    margin: 0 8px;
    opacity: 0.6;
}

.clickable-tag {
    cursor: pointer;
    user-select: none;
}
</style>
