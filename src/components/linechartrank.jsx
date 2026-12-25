// 解析单场对局中当前用户的顺位（支持同分并列取平均顺位，如 2.5位）
function parseRecentRanks(recentTen, targetName) {
  return Object.keys(recentTen)
    .sort((a, b) => Number(a) - Number(b)) // 1(最远) -> 10(最近) 从左到右排列
    .map((key) => {
      const match = recentTen[key]
      const players = [
        { name: match.p1, score: Number(match.score1) },
        { name: match.p2, score: Number(match.score2) },
        { name: match.p3, score: Number(match.score3) },
        { name: match.p4, score: Number(match.score4) },
      ].filter((p) => p.name !== undefined)

      const me = players.find((p) => p.name === targetName)
      if (!me) {
        return { gameIndex: Number(key), rank: 4 }
      }

      // 统计严格比当前玩家分数高的人数，以及与当前玩家同分的人数
      const higherCount = players.filter((p) => p.score > me.score).length
      const tiedCount = players.filter((p) => p.score === me.score).length

      // 并列顺位平均值 = 起始名次 + (并列人数 - 1) / 2
      const avgRank = higherCount + 1 + (tiedCount - 1) / 2

      return {
        gameIndex: Number(key),
        rank: avgRank,
      }
    })
}

export default function RecentTenRankChart({ recentTen, userName }) {
  const matches = parseRecentRanks(recentTen, userName)

  const width = 620
  const height = 220
  const pad = { top: 26, right: 28, bottom: 38, left: 56 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const yTicks = [1, 2, 3, 4]

  // 1位在最上方，4位在最下方
  const getY = (rank) => pad.top + ((rank - 1) / 3) * plotH

  const getX = (idx) => {
    if (matches.length === 1) return pad.left + plotW / 2
    return pad.left + (idx / (matches.length - 1)) * plotW
  }

  const points = matches.map((m, idx) => ({
    ...m,
    x: getX(idx),
    y: getY(m.rank),
  }))

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', minWidth: '420px', height: 'auto', display: 'block' }}
      >
        {/* Y 轴 1位 ~ 4位 水平网格线与标签 */}
        {yTicks.map((rank) => {
          const y = getY(rank)
          return (
            <g key={rank}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke="#f1f5f9"
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fontWeight="400"
                fill="#64748b"
              >
                {rank}位
              </text>
            </g>
          )
        })}

        {/* 折线主体 */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polylinePoints}
          />
        )}

        {/* X 轴场次标签与顺位圆点 */}
        {points.map((p) => (
          <g key={p.gameIndex}>
            <text
              x={p.x}
              y={height - pad.bottom + 20}
              textAnchor="middle"
              fontSize="12"
              fontWeight="500"
              fill="#64748b"
            >
              第{p.gameIndex}场
            </text>

            <circle
              cx={p.x}
              cy={p.y}
              r={4.5}
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth="2"
            />

            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#334155"
            >
              {p.rank}位
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}