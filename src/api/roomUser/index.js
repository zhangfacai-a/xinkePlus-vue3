import request from '@/utils/request'

// 直播间分页（系统入口）
// GET /live/room/list?shopName=&roomKey=&pageNum=&pageSize=
export function pageRoom(params) {
    return request({
        url: '/live/room/list',
        method: 'get',
        params
    })
}

// 直播间用户分页（房间维度）
// GET /live/roomUserManage/room/{roomId}/users?nickname=&secUid=&ownerName=&followStatus=&pageNum=&pageSize=
export function pageRoomUsers(roomId, params) {
    return request({
        url: `/live/roomUserManage/room/${roomId}/users`,
        method: 'get',
        params
    })
}

// ✅ 导出（按筛选条件导出，不分页）
// GET /live/roomUserManage/room/{roomId}/users/export?...同列表筛选参数
export function exportRoomUsers(roomId, params) {
    return request({
        url: `/live/roomUserManage/room/${roomId}/users/export`,
        method: 'get',
        params,
        responseType: 'blob' // 关键：二进制下载
    })
}

// 更新用户业务字段（房间维度 + 用户维度）
// PUT /live/roomUserManage/room/{roomId}/user/{userId}/biz
export function updateUserBiz(roomId, userId, data) {
    return request({
        url: `/live/roomUserManage/room/${roomId}/user/${userId}/biz`,
        method: 'put',
        data
    })
}

// 用户详情（房间维度）
// GET /live/roomUserManage/room/{roomId}/user/{userId}
export function getUserDetail(roomId, userId) {
    return request({
        url: `/live/roomUserManage/room/${roomId}/user/${userId}`,
        method: 'get'
    })
}

// 插件上报（如果前端也需要调）
// POST /live/roomUser/report
export function reportRoomUser(data) {
    return request({
        url: '/live/roomUser/report',
        method: 'post',
        data
    })
}
