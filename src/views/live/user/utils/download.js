// 简单的 Blob 下载工具（不依赖项目内置 download 方法，避免版本差异）
// 你也可以替换为 RuoYi-Vue3 自带的 download 工具（若你的项目已提供）
export function saveAsXlsx(blob, filename) {
  if (!blob) return
  const data = blob instanceof Blob ? blob : new Blob([blob], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })
  const url = window.URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = filename || 'export.xlsx'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
