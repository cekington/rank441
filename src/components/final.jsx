import { useState } from 'react'
import finalData from '../final.json'

export default function FinalChart() {
  const [sortOrder, setSortOrder] = useState('desc')

  // 1. 处理数据：缺省字段默认为 0，并计算总分
  const processedPlayers = finalData.map((item) => {
    const hc1 = Number(item.hc1 ?? 0)
    const hc2 = Number(item.hc2 ?? 0)
    const hc3 = Number(item.hc3 ?? 0)
    const hc4 = Number(item.hc4 ?? 0)
    // 使用 toFixed(1) 或 Math.round 避免 JS 浮点数精度误差（如 0.1 + 0.2 = 0.30000000000000004）
    const total = Number((hc1 + hc2 + hc3 + hc4).toFixed(2))

    return {
      player: item.player ?? '-',
      hc1,
      hc2,
      hc3,
      hc4,
      total,
    }
  })

  // 2. 仅根据“总分”排序
  const sortedPlayers = [...processedPlayers].sort((a, b) => {
    return sortOrder === 'desc' ? b.total - a.total : a.total - b.total
  })

  // 切换总分排序方向
  const handleTotalSort = () => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
  }

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          overflowX: 'auto',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            backgroundColor: '#fff',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '14px 16px', color: '#475569', fontWeight: '600', whiteSpace: 'nowrap' }}>
                雀士
              </th>
              <th style={{ padding: '14px 16px', color: '#475569', fontWeight: '600', whiteSpace: 'nowrap' }}>
                1回
              </th>
              <th style={{ padding: '14px 16px', color: '#475569', fontWeight: '600', whiteSpace: 'nowrap' }}>
                2回
              </th>
              <th style={{ padding: '14px 16px', color: '#475569', fontWeight: '600', whiteSpace: 'nowrap' }}>
                3回
              </th>
              <th style={{ padding: '14px 16px', color: '#475569', fontWeight: '600', whiteSpace: 'nowrap' }}>
                4回
              </th>
              <th
                onClick={handleTotalSort}
                style={{
                  padding: '14px 16px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  color: '#2563eb',
                  fontWeight: '600',
                  whiteSpace: 'nowrap',
                }}
              >
                合计 {sortOrder === 'desc' ? '↓' : '↑'}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedPlayers.map((row, index) => (
              <tr
                key={row.player}
                style={{
                  borderBottom: '1px solid #f1f5f9',
                  backgroundColor: index % 2 === 0 ? '#ffffff' : '#fafafa',
                }}
              >
                <td
                  style={{
                    padding: '14px 16px',
                    fontWeight: '600',
                    color: '#0f172a',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.player}
                </td>
                <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                  {row.hc1}
                </td>
                <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                  {row.hc2}
                </td>
                <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                  {row.hc3}
                </td>
                <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                  {row.hc4}
                </td>
                <td
                  style={{
                    padding: '14px 16px',
                    color: '#2563eb',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}