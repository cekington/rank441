import fs from 'fs'
import path from 'path'
import readline from 'readline'
import { execSync } from 'child_process'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DATA_DIR = path.join(__dirname, 'src', 'userData')

const PT_LIST = [30, 10, -10, -30]

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

const ask = (question) => new Promise((resolve) => rl.question(question, resolve))

// 在 userData 中按忽略大小写的方式查找已有玩家文件
function findUserFile(dir, name) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
  const target = `${name.toLowerCase()}.json`
  const matched = files.find((f) => f.toLowerCase() === target)
  return matched ? path.join(dir, matched) : path.join(dir, `${name}.json`)
}

// 更新 recentTen（最新对局放在 "1"，最多保留 10 条）
function updateRecentTen(oldRecentTen, newMatch) {
  const existing = Object.keys(oldRecentTen || {})
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => oldRecentTen[k])

  const merged = [...existing, newMatch].slice(-10)
  const result = {}
  merged.forEach((match, idx) => {
    result[String(idx + 1)] = match
  })
  return result
}

async function main() {
  console.log('\n🀄 Rank 441 · 四麻战绩自动结算录入工具（支持同分平分顺位点）\n')

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }

  const existingUsers = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => path.basename(f, '.json'))

  console.log('当前已有雀士:', existingUsers.join(', ') || '暂无')
  console.log('请依次输入本局 4 位雀士的 ID 和终局点数（顺序随意）：\n')

  const rawEntries = []

  for (let i = 0; i < 4; i++) {
    const name = (await ask(`👉 玩家 ${i + 1} 雀士 ID: `)).trim()
    if (!name) {
      console.log('❌ 雀士 ID 不能为空，已退出。')
      rl.close()
      return
    }

    const gameScore = Number(await ask('   终局点数 (如 32500): '))
    if (isNaN(gameScore)) {
      console.log('❌ 点数必须是数字，已退出。')
      rl.close()
      return
    }

    rawEntries.push({ name, gameScore })
  }

  // 按点数从高到低排序并计算同分平分顺位与段位分
  const sorted = [...rawEntries].sort((a, b) => b.gameScore - a.gameScore)
  const rankedEntries = []
  let i = 0
  while (i < sorted.length) {
    let j = i
    while (j + 1 < sorted.length && sorted[j + 1].gameScore === sorted[i].gameScore) j++

    const tieCount = j - i + 1
    let sumPt = 0
    let sumRank = 0
    for (let k = i; k <= j; k++) {
      sumPt += PT_LIST[k]
      sumRank += k + 1
    }

    const avgUma = sumPt / tieCount
    const avgRank = Number((sumRank / tieCount).toFixed(2))
    const isFirst = i === 0 && tieCount < 4 ? Number((1 / tieCount).toFixed(4)) : 0
    const isNoFour = j < 3 ? 1 : tieCount === 4 ? 0.75 : Number(((tieCount - 1) / tieCount).toFixed(4))

    for (let k = i; k <= j; k++) {
      // 核心公式：(终局点数 - 25000) / 1000 + 顺位分
      const basePt = (sorted[k].gameScore - 25000) / 1000
      const totalPtDelta = Number((basePt + avgUma).toFixed(2))

      rankedEntries.push({
        ...sorted[k],
        rank: avgRank,
        ptDelta: totalPtDelta,
        isFirst,
        isNoFour,
      })
    }
    i = j + 1
  }

  // 核对总点数并展示结果
  const totalPoints = rankedEntries.reduce((sum, item) => sum + item.gameScore, 0)
  console.log('\n📋 自动结算结果核对（同分已自动平分）：')
  if (totalPoints !== 100000) {
    console.log(`⚠️  注意：四人总点数为 ${totalPoints}（标准四麻为 100000）`)
  }

  rankedEntries.forEach((e) => {
    const ptStr = e.ptDelta >= 0 ? `+${e.ptDelta}` : `${e.ptDelta}`
    console.log(`   第 ${e.rank} 位: ${e.name} | 点数: ${e.gameScore} | 段位分: ${ptStr}`)
  })

  const confirm = (await ask('\n确认写入 userData/*.json？(y/n): ')).trim().toLowerCase()
  if (confirm !== 'y') {
    console.log('已取消写入。')
    rl.close()
    return
  }

  // 构造本局 recentTen 记录（按点数从高到低 p1 ~ p4）
  const matchRecord = {
    p1: rankedEntries[0].name,
    score1: rankedEntries[0].gameScore,
    p2: rankedEntries[1].name,
    score2: rankedEntries[1].gameScore,
    p3: rankedEntries[2].name,
    score3: rankedEntries[2].gameScore,
    p4: rankedEntries[3].name,
    score4: rankedEntries[3].gameScore,
  }

  // 逐个更新玩家的 <userName>.json 文件
  const updatedFiles = []
  rankedEntries.forEach((entry) => {
    const filePath = findUserFile(DATA_DIR, entry.name)
    let userData

    if (fs.existsSync(filePath)) {
      const u = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
      const oldCount = Number(u.count) || 0
      const newCount = oldCount + 1

      userData = {
        ...u,
        name: u.name || entry.name,
        score: Number(((Number(u.score) || 0) + entry.ptDelta).toFixed(2)),
        count: newCount,
        avgRank: Number((((Number(u.avgRank) || 0) * oldCount + entry.rank) / newCount).toFixed(2)),
        firstRate: Number(((((Number(u.firstRate) || 0) / 100) * oldCount + entry.isFirst) / newCount * 100).toFixed(2)),
        noFourRate: Number(((((Number(u.noFourRate) || 0) / 100) * oldCount + entry.isNoFour) / newCount * 100).toFixed(2)),
        recentTen: updateRecentTen(u.recentTen, matchRecord),
        honors: u.honors
      }
    } else {
      userData = {
        name: entry.name,
        score: entry.ptDelta,
        count: 1,
        avgRank: entry.rank,
        firstRate: Number((entry.isFirst * 100).toFixed(2)),
        noFourRate: Number((entry.isNoFour * 100).toFixed(2)),
        recentTen: {
          1: matchRecord,
        },
        honors: []
      }
    }

    fs.writeFileSync(filePath, JSON.stringify(userData, null, 2), 'utf-8')
    updatedFiles.push(path.basename(filePath))
  })

  console.log(`\n✅ 成功更新以下文件：${updatedFiles.join(', ')}`)

  const deploy = (await ask('是否立即发布更新到 GitHub Pages？(y/n): ')).trim().toLowerCase()
  if (deploy === 'y') {
    console.log('\n🚀 正在执行 npm run deploy...\n')
    try {
      execSync('npm run deploy', { stdio: 'inherit' })
      console.log('\n🎉 线上排行榜已成功更新！')
    } catch {
      console.error('\n❌ 自动部署失败，请手动在终端运行 npm run deploy')
    }
  }

  rl.close()
}

main()