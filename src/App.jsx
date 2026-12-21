import Header from './components/header'
import ChartSection from './components/chart'
import FinalChart from './components/final'
import './App.css'

function App() {
  return (
    <div
      style={{
        maxWidth: '900px',
        margin: '0 auto',
        padding: '40px 20px',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <Header />
      <main style={{ display: 'flex', flexDirection: 'column', gap: '48px', padding: '24px 0' }}>
        {/* 区块 1：决赛表格 */}
        <section>
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '4px', height: '20px', backgroundColor: '#2563eb', borderRadius: '2px' }} />
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
              决赛
            </h2>
          </div>
          <FinalChart />
        </section>

        {/* 分割线（可选，如果觉得间距够了可以删掉这行 hr） */}
        <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: 0 }} />

        {/* 区块 2：总排行榜 */}
        <section>
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '4px', height: '20px', backgroundColor: '#64748b', borderRadius: '2px' }} />
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
              常规赛
            </h2>
          </div>
          <ChartSection />
        </section>
      </main>
    </div>
  )
}

export default App
