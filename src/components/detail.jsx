import { useParams, Link } from 'react-router-dom'
import RecentTenScoreChart from './linechartscore'
import RecentTenRankChart from './linechartrank'

// 自动加载所有雀士数据
const userModules = import.meta.glob('../userData/*.json', { eager: true })
const users = Object.values(userModules).map((mod) => mod.default || mod)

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
                  color: item.label === '段位分' && user.score > 0 ? '#16a34a' : '#0f172a',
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
          </div>
        </section>

      {/* Section 3：历史记录（留白占位） */}
      <section>
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '4px', height: '20px', backgroundColor: '#64748b', borderRadius: '2px' }} />
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
            历史记录
          </h2>
        </div>

        <div
          style={{
            minHeight: '140px',
            backgroundColor: '#ffffff',
            border: '1px dashed #cbd5e1',
            borderRadius: '12px',
            padding: '24px',
          }}
        />
      </section>
    </div>
  )
}