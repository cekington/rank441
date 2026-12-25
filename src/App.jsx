import { HashRouter, Routes, Route } from 'react-router-dom'
import UserDetail from './components/detail'
import Header from './components/header'
import ChartSection from './components/chart'
import FinalChart from './components/final'
import './App.css'

const isFinal = false

function App() {
  return (
    <HashRouter>
      <div
        style={{
          width: '100%',
          maxWidth: '960px',
          margin: '0 auto',
          padding: '40px 20px',
          boxSizing: 'border-box',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <Header />
        <main style={{ padding: '24px 0' }}>
          <Routes>
            {/* 首页：保留你原来的决赛 + 常规赛双区块结构 */}
            <Route
              path="/"
              element={
                <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
                  {/* 区块 1：决赛表格 */}
                  {isFinal && (
                    <>
                      <section>
                        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ width: '4px', height: '20px', backgroundColor: '#2563eb', borderRadius: '2px' }} />
                          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
                            决赛 (2026年12月26日)
                          </h2>
                        </div>
                        <FinalChart />
                      </section>
                      <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: 0 }} />
                    </>
                  )}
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
                </div>
              }
            />

            {/* 个人战绩详情页：点击雀士名字后跳转到这里 */}
            <Route path="/:userName" element={<UserDetail />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}

export default App
