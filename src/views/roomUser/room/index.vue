<template>
    <div class="app-container">
        <el-card shadow="never" class="mb10">
            <el-form :model="query" :inline="true" label-width="90px">
                <el-form-item label="店铺名">
                    <el-input v-model="query.shopName" placeholder="模糊搜索店铺名" clearable style="width: 240px"
                        @keyup.enter="load" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" icon="Search" @click="load">搜索</el-button>
                    <el-button icon="Refresh" @click="reset">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card shadow="never">
            <div class="head">
                <div class="title">直播间</div>
                <div class="sub">点击进入用户列表（负责人/状态/订单号在详情页维护）</div>
            </div>

            <el-table v-loading="loading" :data="list">
                <el-table-column label="ID" prop="id" width="80" />
                <el-table-column label="直播间标识(room_key)" prop="roomKey" min-width="220" show-overflow-tooltip />
                <el-table-column label="店铺名" prop="shopName" min-width="220" show-overflow-tooltip />
                <el-table-column label="最近上报" prop="lastSeenTime" width="180" />
                <el-table-column label="操作" width="120" fixed="right">
                    <template #default="{ row }">
                        <el-button type="primary" link icon="View" @click="goUsers(row)">进入</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <pagination v-show="total > 0" :total="total" v-model:page="query.pageNum" v-model:limit="query.pageSize"
                @pagination="load" />
        </el-card>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pageRoom } from '@/api/roomUser'

const router = useRouter()

const loading = ref(false)
const list = ref([])
const total = ref(0)

const query = reactive({
    pageNum: 1,
    pageSize: 10,
    shopName: undefined
})

async function load() {
    loading.value = true
    try {
        const res = await pageRoom(query)
        // RuoYi 通常返回 { rows, total }
        list.value = res?.rows || []
        total.value = res?.total || 0
    } finally {
        loading.value = false
    }
}

function reset() {
    query.pageNum = 1
    query.shopName = undefined
    load()
}

function goUsers(row) {
    router.push({
        name: 'RoomUsersUsers2',          // ✅ 对应“子菜单”的路由名称
        params: { roomId: String(row.id) }, // ✅ params 必须是 string 更稳
        query: { shopName: row.shopName || '', roomKey: row.roomKey || '' }
    })
}


onMounted(load)
</script>

<style scoped>
.mb10 {
    margin-bottom: 10px;
}

.head {
    margin-bottom: 12px;
}

.title {
    font-size: 18px;
    font-weight: 800;
}

.sub {
    margin-top: 4px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}
</style>
