import request from '@/utils/request'

/** 直播间列表 */
export function listRooms(params) {
  return request({
    url: '/admin/live/room/page',
    method: 'get',
    params
  })
}

/** 导出：每行=用户（按直播间筛选条件导出） */
export function exportRoomUsers(params) {
  return request({
    url: '/admin/live/room/export-users',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/** 直播间用户列表（详情页） */
export function listUsers(params) {
  return request({
    url: '/admin/live/user/page',
    method: 'get',
    params
  })
}

/** 更新用户状态 */
export function updateUserStatus(data) {
  return request({
    url: '/admin/live/user/status',
    method: 'put',
    data
  })
}

/** 评论列表（弹窗） */
export function listComments(params) {
  return request({
    url: '/admin/live/comment/list',
    method: 'get',
    params
  })
}

/** 导出：每行=评论（按用户筛选条件导出） */
export function exportRoomUserComments(params) {
  return request({
    url: '/admin/live/user/export-comments',
    method: 'get',
    params,
    responseType: 'blob'
  })
}