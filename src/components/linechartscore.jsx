// 解析单场对局中当前用户的得分
function parseRecentMatches(recentTen, targetName) {
  return Object.keys(recentTen)
    .sort((a, b) => Number(a) - Number(b)) // 1(最远) -> 10(最近) 从左到右排列
    .map((key) => {
      const match = recentTen[key]
      const players = [
        { name: match.p1, score: match.score1 },
        { name: match.p2, score: match.score2 },
        { name: match.p3, score: match.score3 },
        { name: match.p4, score: match.score4 },
      ].filter((p) => p.name !== undefined)

      const me = players.find((p) => p.name === targetName)

      return {
        gameIndex: Number(key),
        score: me ? Number(me.score) : 25000,
      }
    })
}

export default function RecentTenScoreChart({ recentTen, userName }) {
  const matches = parseRecentMatches(recentTen, userName)

  const BASE_SCORE = 25000
  const width = 620
  const height = 260
  const pad = { top: 26, right: 28, bottom: 38, left: 56 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  // 计算以 25000 为对称中心的 Y 轴范围
  const scores = matches.map((m) => m.score)
  const maxDiff = Math.max(
    25000,
    ...scores.map((s) => Math.abs(s - BASE_SCORE))
  )
  const stepUnit = Math.ceil(maxDiff / 25000) * 12500
  const yMax = BASE_SCORE + stepUnit * 2
  const yMin = BASE_SCORE - stepUnit * 2
  const yTicks = [
    yMax,
    BASE_SCORE + stepUnit,
    BASE_SCORE,
    BASE_SCORE - stepUnit,
    yMin,
  ]

  const getY = (val) =>
    pad.top + ((yMax - val) / (yMax - yMin)) * plotH

  const getX = (idx) => {
    if (matches.length === 1) return pad.left + plotW / 2
    return pad.left + (idx / (matches.length - 1)) * plotW
  }

  const points = matches.map((m, idx) => ({
    ...m,
    x: getX(idx),
    y: getY(m.score),
  }))

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ')
  const baseY = getY(BASE_SCORE)

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', minWidth: '420px', height: 'auto', display: 'block' }}
      >
        {/* Y 轴网格线与刻度文字 */}
        {yTicks.map((tick) => {
          const y = getY(tick)
          const isBase = tick === BASE_SCORE
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke={isBase ? '#f59e0b' : '#f1f5f9'}
                strokeWidth={isBase ? '1.8' : '1'}
                strokeDasharray={isBase ? '6 4' : 'none'}
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fontWeight={isBase ? '700' : '400'}
                fill={isBase ? '#d97706' : '#64748b'}
              >
                {tick}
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

        {/* X 轴标签与数据点 */}
        {points.map((p) => {
          const isAboveBase = p.score >= BASE_SCORE
          return (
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
                fill={isAboveBase ? '#16a34a' : '#dc2626'}
                stroke="#ffffff"
                strokeWidth="2"
              />

              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill={isAboveBase ? '#15803d' : '#b91c1c'}
              >
                {p.score}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}