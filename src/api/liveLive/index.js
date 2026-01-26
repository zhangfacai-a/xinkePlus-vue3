import request from '@/utils/request'

const BASE = '/admin/liveLive'

// ========== 直播间维度 ==========

// 分页：GET + params
export function pageRooms(params) {
    return request({
        url: `${BASE}/room/page`,
        method: 'get',
        params
    })
}

// 导出：POST + data + blob（和后端 @PostMapping 对齐）
export function exportRooms(data) {
    return request({
        url: `${BASE}/room/export`,
        method: 'post',
        data,
        responseType: 'blob'
    })
}

// roomName 下的每场直播（roomId）分页：GET + params
export function pageRoomSessions(params) {
    return request({
        url: `${BASE}/room/session/page`,
        method: 'get',
        params
    })
}

// roomId 下的上报明细分页：GET + params
export function pageSessionReports(params) {
    return request({
        url: `${BASE}/session/report/page`,
        method: 'get',
        params
    })
}


// ========== 负责人维度 ==========

// 分页：GET + params
export function pageOwners(params) {
    return request({
        url: `${BASE}/owner/page`,
        method: 'get',
        params
    })
}

// 导出：POST + data + blob
export function exportOwners(data) {
    return request({
        url: `${BASE}/owner/export`,
        method: 'post',
        data,
        responseType: 'blob'
    })
}

// 某负责人下的直播间列表分页：GET + params
export function pageOwnerRooms(params) {
    return request({
        url: `${BASE}/owner/room/page`,
        method: 'get',
        params
    })
}

// 某负责人 + roomName 下的上报明细分页：GET + params
// ⚠️ 注意：后端路径是 /owner/room/report/page
export function pageOwnerRoomReports(params) {
    return request({
        url: `${BASE}/owner/room/report/page`,
        method: 'get',
        params
    })
}

// 调试用
export function ping() {
    return request({
        url: `${BASE}/ping`,
        method: 'get'
    })
}
