import { useParams, Link } from 'react-router-dom'
import RecentTenScoreChart from './linechartscore'
import RecentTenRankChart from './linechartrank'

// 自动加载所有雀士数据
const userModules = import.meta.glob('../userData/*.json', { eager: true })
const users = Object.values(userModules).map((mod) => mod.default || mod)

const TIER_CONFIG = {
  Gold: {
    bg: '#fef3c7',
    border: '#f59e0b',
  },
  Platinum: {
    bg: '#f3e8ff',
    border: '#a855f7',
  },
  Silver: {
    bg: '#e0f2fe',
    border: '#38bdf8',
  },
  Bronze: {
    bg: '#ffffff',
    border: '#cbd5e1',
  },
}

export default function UserDetail() {
  const { userName } = useParams()

  // 计算全服固定排名
  const rankedUsers = [...users]
    .sort((a, b) => b.score - a.score)
    .map((user, idx, arr) => {
      const rank =
        idx > 0 && user.score === arr[idx - 1].score
          ? arr[idx - 1].rank
          : idx + 1
      return { ...user, rank }
    })

  const user = rankedUsers.find((u) => u.name === userName)

  if (!user) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center' }}>
        <h2 style={{ color: '#0f172a' }}>未找到雀士 "{userName}" 的数据</h2>
        <Link to="/" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: '500' }}>
          ← 返回排行榜
        </Link>
      </div>
    )
  }

  // 第一部分：赛季数据横向展示项
  const seasonStats = [
    { label: '排名', value: `#${user.rank}` },
    { label: '段位分', value: user.score },
    { label: '总对局数', value: user.count },
    { label: '平均顺位', value: Number(user.avgRank).toFixed(2) },
    { label: '一位率', value: `${Number(user.firstRate).toFixed(2)}%` },
    { label: '避四率', value: `${Number(user.noFourRate).toFixed(2)}%` },
  ]

  const recentMatches = Object.entries(user.recentTen || {})
  .sort(([a], [b]) => Number(a) - Number(b))
  .map(([matchId, match]) => ({
    matchId,
    players: [
      { rank: 1, name: match.p1, score: match.score1 },
      { rank: 2, name: match.p2, score: match.score2 },
      { rank: 3, name: match.p3, score: match.score3 },
      { rank: 4, name: match.p4, score: match.score4 },
    ],
  }))

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '36px' }}>
      {/* 顶部返回按钮与雀士名称 */}
      <div>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            marginBottom: '12px',
            color: '#2563eb',
            textDecoration: 'none',
            fontWeight: '500',
            fontSize: '0.95rem',
          }}
        >
          ← 返回排行榜
        </Link>
        <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '700', color: '#0f172a' }}>
          {user.name}
        </h1>
      </div>

      {/* Section 1：赛季数据（横向排开） */}
      <section>
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '4px', height: '20px', backgroundColor: '#2563eb', borderRadius: '2px' }} />
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
            赛季数据
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
            overflow: 'hidden',
          }}
        >
          {seasonStats.map((item, idx) => (
            <div
              key={item.label}
              style={{
                flex: '1 1 120px',
                padding: '18px 16px',
                textAlign: 'center',
                borderRight: idx < seasonStats.length - 1 ? '1px solid #f1f5f9' : 'none',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '6px' }}>
                {item.label}
              </div>
              <div
                style={{
                  fontSize: '1.25rem',
                  fontWeight: '700',
                  color: item.label === '段位分' ? user.score > 0 ? '#16a34a' : user.score < 0 ? '#dc2626' : '#0f172a' : '#0f172a',
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2：最近10场半庄 */}
      <section>
        {/* 主标题 */}
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '4px', height: '20px', backgroundColor: '#64748b', borderRadius: '2px' }} />
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
            最近10场半庄
          </h2>
        </div>

        {/* 上下堆叠容器：每个图表独占一行，宽敞清晰 */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {/* 子卡片 1：得点推移 */}
          <div
            style={{
              padding: '16px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
            }}
          >
            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '3px', height: '16px', backgroundColor: '#94a3b8', borderRadius: '2px' }} />
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '600', color: '#334155' }}>
                得点推移
              </h3>
            </div>
            <RecentTenScoreChart recentTen={user.recentTen} userName={user.name} />
          </div>

          {/* 子卡片 2：顺位推移 */}
          <div
            style={{
              padding: '16px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
            }}
          >
            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '3px', height: '16px', backgroundColor: '#94a3b8', borderRadius: '2px' }} />
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '600', color: '#334155' }}>
                顺位推移
              </h3>
            </div>
            <RecentTenRankChart recentTen={user.recentTen} userName={user.name} />
          </div>

          {/* 子卡片 3：半庄明细 */}
          <div
            style={{
              padding: '16px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
            }}
          >
            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '3px', height: '16px', backgroundColor: '#94a3b8', borderRadius: '2px' }} />
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '600', color: '#334155' }}>
                半庄明细
              </h3>
            </div>

            {recentMatches.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px dashed #cbd5e1',
                  borderRadius: '12px',
                  padding: '32px 24px',
                  textAlign: 'center',
                  color: '#94a3b8',
                  fontSize: '0.95rem',
                }}
              >
                暂无对局记录
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '16px',
                }}
              >
                {recentMatches.map((match) => (
                  <div
                    key={match.matchId}
                    style={{
                      minWidth: 0,
                      padding: '16px 18px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                    }}
                  >
                    {/* 卡片头部：场次编号 */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '10px',
                        paddingBottom: '8px',
                        borderBottom: '1px solid #f1f5f9',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        color: '#64748b',
                      }}
                    >
                      <span>第 {match.matchId} 场</span>
                    </div>

                    {/* 4位雀士顺位与得点列表 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {match.players.map((p) => {
                        const isCurrentUser = p.name === user.name
                        return (
                          <div
                            key={p.rank}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              backgroundColor: isCurrentUser ? '#eff6ff' : 'transparent',
                              fontWeight: isCurrentUser ? '700' : '500',
                              color: isCurrentUser ? '#1d4ed8' : '#334155',
                              fontSize: '0.95rem',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                              <span
                                style={{
                                  width: '20px',
                                  height: '20px',
                                  borderRadius: '4px',
                                  backgroundColor:
                                    p.rank === 1
                                      ? '#fef3c7'
                                      : p.rank === 4
                                        ? '#fee2e2'
                                        : '#f1f5f9',
                                  color:
                                    p.rank === 1
                                      ? '#b45309'
                                      : p.rank === 4
                                        ? '#dc2626'
                                        : '#64748b',
                                  fontSize: '0.78rem',
                                  fontWeight: '700',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {p.rank}
                              </span>
                              <span
                                style={{
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {p.name}
                              </span>
                            </div>

                            <span style={{ fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                              {p.score.toLocaleString()}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}  
          </div>
        </div>
      </section>

      {/* Section 3：历史记录（荣誉展示） */}
      <section>
        {/* Gold 专属金色动态发光与流光动画 */}
        <style>{`
          @keyframes goldGlow {
            0%, 100% {
              box-shadow: 0 2px 10px rgba(245, 158, 11, 0.25), 0 0 0 1px rgba(245, 158, 11, 0.2);
            }
            50% {
              box-shadow: 0 4px 20px rgba(245, 158, 11, 0.6), 0 0 12px rgba(251, 191, 36, 0.45);
            }
          }

          @keyframes goldShimmer {
            0% {
              transform: translateX(-150%) skewX(-25deg);
            }
            60%, 100% {
              transform: translateX(250%) skewX(-25deg);
            }
          }

          .honor-card-gold {
            position: relative;
            overflow: hidden;
            animation: goldGlow 2s ease-in-out infinite;
          }

          .honor-card-gold::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 50%;
            height: 100%;
            background: linear-gradient(
              90deg,
              rgba(255, 255, 255, 0) 0%,
              rgba(255, 255, 255, 0.65) 50%,
              rgba(255, 255, 255, 0) 100%
            );
            animation: goldShimmer 3s infinite;
            pointer-events: none;
          }
        `}</style>

        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '4px', height: '20px', backgroundColor: '#f59e0b', borderRadius: '2px' }} />
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
            历史荣誉
          </h2>
        </div>

        {!user.honors || user.honors.length === 0 ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '32px 24px',
              textAlign: 'center',
              color: '#94a3b8',
              fontSize: '0.95rem',
            }}
          >
            暂无历史荣誉记录
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '16px',
            }}
          >
            {user.honors.map((honor, idx) => {
              const style = TIER_CONFIG[honor.tier] || TIER_CONFIG.Bronze
              const isGold = honor.tier === 'Gold'

              return (
                <div
                  key={`${honor.date}-${honor.event}-${idx}`}
                  className={isGold ? 'honor-card-gold' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '16px 18px',
                    backgroundColor: style.bg,
                    border: `1.5px solid ${style.border}`,
                    borderRadius: '12px',
                    boxShadow: isGold ? undefined : '0 2px 8px rgba(0, 0, 0, 0.04)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '1.05rem',
                      fontWeight: '700',
                      color: '#0f172a',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={honor.event}
                  >
                    {honor.event}
                  </div>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', flexShrink: 0 }}>
                    {honor.date}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>          
    </div>
  )
}