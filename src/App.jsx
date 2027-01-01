import { useCallback, useEffect, useMemo, useState } from 'react'
import portfolioData from '../data/portfolio-data.json'
import Activities from './components/Activities'
import CareerTimeline from './components/CareerTimeline'
import Footer from './components/Footer'
import Header from './components/Header'
import Intro from './components/Intro'
import Ledger from './components/Ledger'
import Monitor from './components/Monitor'
import TechIndex from './components/TechIndex'
import { WRAP } from './components/layout'
import {
  activityItems,
  buildTechIndex,
  buildTimeline,
  describeFilter,
  featuredProjectId,
  filterProjects,
  projectIdFromHash,
  projectNeighbors,
  toggleFilter,
  trackCounts,
} from './utils/career'

const { personalInfo, projects } = portfolioData
const activities = activityItems(portfolioData.activities)
const counts = trackCounts(projects)
const NO_FILTER = { track: null, tech: null }
// 첫 화면에 이름을 적는 최근 작업의 수. 목록은 최신순이다.
const RECENT_COUNT = 3
const recent = projects.slice(0, RECENT_COUNT)

function App() {
  const today = useMemo(() => new Date(), [])
  const timeline = useMemo(() => buildTimeline(projects, today), [today])
  const techIndex = useMemo(() => buildTechIndex(projects, today), [today])

  // 테마 클래스는 index.html의 스크립트가 미리 붙여 둔다
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [filter, setFilter] = useState(NO_FILTER)
  const [openIds, setOpenIds] = useState(() => new Set())
  // 모니터에 올라가 있는 프로젝트
  const [selectedId, setSelectedId] = useState(() => featuredProjectId(projects))
  // 같은 곳으로 다시 이동할 수 있도록 매번 새 객체를 넣는다
  const [scrollTarget, setScrollTarget] = useState(null)

  const visibleProjects = useMemo(() => filterProjects(projects, filter), [filter])
  const visibleIds = useMemo(() => new Set(visibleProjects.map((project) => project.id)), [visibleProjects])
  const filterLabel = describeFilter(filter)
  const selected = projects.find((project) => project.id === selectedId)

  useEffect(() => {
    if (!import.meta.env.DEV) return
    timeline.skipped.forEach(({ id, reason }) => {
      const why = reason === 'period' ? '기간을 해석할 수 없음' : '분류되는 역할이 없음'
      console.warn(`[career] ${id}: 타임라인에서 제외 (${why})`)
    })
    timeline.unclassified.forEach(({ id, roles }) => {
      console.warn(`[career] ${id}: 분류되지 않은 역할 ${roles.join(', ')}`)
    })
  }, [timeline])

  // 기록을 펼치고 그 위치로 이동한다. 걸러 보기로 숨겨져 있으면 걸러 보기를 해제한다.
  const openProject = useCallback((id) => {
    setFilter((current) =>
      filterProjects(projects, current).some((project) => project.id === id) ? current : NO_FILTER,
    )
    setOpenIds((current) => new Set(current).add(id))
    setSelectedId(id)
    setScrollTarget({ id })
  }, [])

  useEffect(() => {
    const openFromHash = () => {
      const id = projectIdFromHash(window.location.hash, projects)
      if (id) openProject(id)
    }
    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [openProject])

  useEffect(() => {
    if (!scrollTarget) return
    document.getElementById(scrollTarget.id)?.scrollIntoView({ block: 'start' })
    // 걸러 본 결과로 화면만 옮기면 키보드 포커스가 뒤에 남으므로 제목으로 함께 옮긴다
    if (scrollTarget.id === 'ledger') document.getElementById('ledger-title')?.focus({ preventScroll: true })
  }, [scrollTarget])

  const toggleEntry = (id) => {
    const opening = !openIds.has(id)
    setOpenIds((current) => {
      const next = new Set(current)
      if (opening) next.add(id)
      else next.delete(id)
      return next
    })
    if (opening) {
      setSelectedId(id)
      window.history.replaceState(null, '', `#${id}`)
    }
  }

  // 역할 버튼은 기록 바로 옆에 있으므로 화면을 옮기지 않는다
  const pickTrack = (trackId) => setFilter((current) => toggleFilter(current, 'track', trackId))

  // 기술은 기록에서 먼 곳에서도 누르므로 기록으로 데려간다
  const pickTech = (name) => {
    setFilter((current) => toggleFilter(current, 'tech', name))
    setScrollTarget({ id: 'ledger' })
  }

  const clearFilter = () => setFilter(NO_FILTER)

  const toggleTheme = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // 저장할 수 없으면 이번 방문에만 적용된다
    }
    setDark(next)
  }

  return (
    <div className="min-h-screen">
      <a
        href="#ledger"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:bg-paper focus:px-3 focus:py-2"
      >
        기록으로 건너뛰기
      </a>
      <Header personalInfo={personalInfo} dark={dark} onToggleTheme={toggleTheme} />
      <main>
        <div
          className={`${WRAP} grid grid-cols-[minmax(0,1fr)] items-center gap-8 pb-8 pt-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:pb-10 lg:pt-6`}
        >
          <Intro
            personalInfo={personalInfo}
            recent={recent}
            selectedId={selectedId}
            onSelect={setSelectedId}
            today={today}
          />
          {selected && (
            <Monitor
              project={selected}
              neighbors={projectNeighbors(projects, selected.id)}
              onSelect={setSelectedId}
              onOpen={openProject}
              today={today}
            />
          )}
        </div>
        <CareerTimeline
          timeline={timeline}
          visibleIds={visibleIds}
          selectedId={selectedId}
          onSelectProject={setSelectedId}
        />
        <Ledger
          projects={visibleProjects}
          filter={filter}
          filterLabel={filterLabel}
          trackCounts={counts}
          openIds={openIds}
          onToggle={toggleEntry}
          onPickTrack={pickTrack}
          onPickTech={pickTech}
          onClearFilter={clearFilter}
          today={today}
        />
        <TechIndex
          techIndex={techIndex}
          startYear={timeline.years[0]}
          endYear={today.getFullYear() + 1}
          activeTech={filter.tech}
          onPickTech={pickTech}
        />
        <Activities activities={activities} />
      </main>
      <Footer personalInfo={personalInfo} />
    </div>
  )
}

export default App
