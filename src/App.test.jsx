// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import data from '../data/portfolio-data.json'
import App from './App'
import { featuredProjectId, filterProjects, projectImages, roleTracks, splitIntro, splitTech } from './utils/career'

const { personalInfo, projects, activities } = data
const entryButton = (id) => document.getElementById(id).querySelector('button[aria-expanded]')
const ledgerHeading = () => screen.getByRole('heading', { name: /^기록 \d+건/ }).textContent
const expandedCount = () => document.querySelectorAll('button[aria-expanded="true"]').length
const monitor = () => screen.getByRole('figure', { name: '프로젝트 화면' })
const trackButton = (label) => screen.getByRole('button', { name: new RegExp(`^${label} \\d+$`) })
const byName = (id) => projects.find((project) => project.id === id).name

beforeEach(() => {
  window.location.hash = ''
  document.documentElement.classList.remove('dark')
  localStorage.clear()
  // jsdom에는 scrollIntoView가 없다
  Element.prototype.scrollIntoView = vi.fn()
})

afterEach(cleanup)

describe('App', () => {
  it('머리 영역에 이름, 직함, 소개 문장, 연락 링크를 보여 준다', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: personalInfo.name })).toBeTruthy()
    expect(screen.getByText(personalInfo.title.split(' / ').join(', '))).toBeTruthy()
    const { lead, rest } = splitIntro(personalInfo.intro)
    expect(screen.getByText(lead)).toBeTruthy()
    expect(screen.getByText(rest)).toBeTruthy()
    const mailLinks = screen.getAllByRole('link', { name: personalInfo.email })
    expect(mailLinks[0].getAttribute('href')).toBe(`mailto:${personalInfo.email}`)
  })

  it('수상·대외 활동을 제목과 링크로 보여 준다', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 2, name: '수상·대외 활동' })).toBeTruthy()
    expect(activities.length).toBeGreaterThan(0)
    const section = document.getElementById('activities')
    for (const activity of activities) {
      expect(section.textContent).toContain(activity.title)
      expect(section.querySelector(`a[href="${activity.url}"]`)).toBeTruthy()
    }
  })

  it('수상·대외 활동은 기술 다음, 연락 바로 위에 놓인다', () => {
    render(<App />)
    const sections = [...document.querySelectorAll('main > section')].map((section) => section.id)
    expect(sections.slice(-2)).toEqual(['tech', 'activities'])
    expect(document.querySelector('main').nextElementSibling.id).toBe('contact')
  })

  it('모든 프로젝트를 접힌 행으로 보여 준다', () => {
    render(<App />)
    expect(ledgerHeading()).toBe(`기록 ${projects.length}건`)
    for (const project of projects) {
      expect(entryButton(project.id).getAttribute('aria-expanded')).toBe('false')
    }
  })

  it('주소의 해시가 가리키는 기록을 펼친다', () => {
    window.location.hash = `#${projects[1].id}`
    render(<App />)
    expect(entryButton(projects[1].id).getAttribute('aria-expanded')).toBe('true')
    expect(expandedCount()).toBe(1)
  })

  it.each(['#no_such_project', '#%E0%A4%A', '#ledger'])('프로젝트가 아닌 해시 %s는 무시한다', (hash) => {
    window.location.hash = hash
    render(<App />)
    expect(ledgerHeading()).toBe(`기록 ${projects.length}건`)
    expect(expandedCount()).toBe(0)
  })

  it('행을 펼치면 주소 해시가 그 기록을 가리킨다', () => {
    render(<App />)
    const { id } = projects[2]
    fireEvent.click(entryButton(id))
    expect(entryButton(id).getAttribute('aria-expanded')).toBe('true')
    expect(window.location.hash).toBe(`#${id}`)
    fireEvent.click(entryButton(id))
    expect(entryButton(id).getAttribute('aria-expanded')).toBe('false')
  })

  it('역할 버튼을 누르면 그 트랙의 기록만 남고, 다시 누르면 전부 보인다', () => {
    render(<App />)
    const expected = filterProjects(projects, { track: 'dev', tech: null }).length
    fireEvent.click(trackButton('개발'))
    expect(ledgerHeading()).toBe(`기록 ${expected}건, 개발 트랙`)
    fireEvent.click(trackButton('개발'))
    expect(ledgerHeading()).toBe(`기록 ${projects.length}건`)
  })

  it('기술 색인에서 기술을 누르면 그 기술을 쓴 기록만 남는다', () => {
    render(<App />)
    const tech = splitTech(projects[0].techStack)[0]
    const expected = filterProjects(projects, { track: null, tech }).length
    fireEvent.click(screen.getByRole('button', { name: (name) => name.startsWith(`${tech} `) }))
    expect(ledgerHeading()).toBe(`기록 ${expected}건, ${tech}`)
    fireEvent.click(screen.getByRole('button', { name: '전체' }))
    expect(ledgerHeading()).toBe(`기록 ${projects.length}건`)
  })

  it('걸러 보기로 숨겨진 기록을 해시로 열면 걸러 보기를 해제한다', () => {
    render(<App />)
    const hidden = projects.find((project) => !roleTracks(project.role).tracks.includes('teach'))
    fireEvent.click(trackButton('강의'))
    expect(document.getElementById(hidden.id)).toBeNull()
    window.location.hash = `#${hidden.id}`
    fireEvent(window, new Event('hashchange'))
    expect(ledgerHeading()).toBe(`기록 ${projects.length}건`)
    expect(entryButton(hidden.id).getAttribute('aria-expanded')).toBe('true')
  })

  it('기술로 걸러 보면 기록 제목으로 이동하고 키보드 포커스도 옮긴다', () => {
    render(<App />)
    const tech = splitTech(projects[0].techStack)[0]
    fireEvent.click(screen.getByRole('button', { name: (name) => name.startsWith(`${tech} `) }))
    const heading = screen.getByRole('heading', { name: /^기록 \d+건/ })
    expect(document.activeElement).toBe(heading)
    const scrolled = Element.prototype.scrollIntoView.mock.contexts.at(-1)
    expect(scrolled.id).toBe('ledger')
  })

  it('기록 옆의 역할 버튼으로 걸러 볼 때는 화면을 옮기지 않는다', () => {
    render(<App />)
    fireEvent.click(trackButton('개발'))
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
  })

  it('처음에는 화면이 있는 가장 최근 프로젝트가 모니터에 올라가 있다', () => {
    render(<App />)
    const featured = projects.find((project) => project.id === featuredProjectId(projects))
    expect(monitor().textContent).toContain(featured.name)
    expect(within(monitor()).getByRole('img').getAttribute('src')).toBe(projectImages(featured)[0].src)
  })

  it('최근 작업 세 건을 보여 주고, 누르면 그 프로젝트가 모니터에 뜬다', () => {
    render(<App />)
    const recent = within(screen.getByRole('list', { name: '최근 작업' })).getAllByRole('button')
    expect(recent.map((button) => button.textContent)).toEqual(
      projects.slice(0, 3).map((project) => expect.stringContaining(project.name)),
    )
    fireEvent.click(recent[2])
    expect(monitor().textContent).toContain(projects[2].name)
  })

  it('타임라인의 클립을 누르면 그 프로젝트가 모니터에 뜨고 기록은 펼치지 않는다', () => {
    render(<App />)
    const oldest = projects.at(-1)
    const clips = screen.getAllByRole('button', { name: (name) => name.startsWith(`${oldest.name}, `) })
    fireEvent.click(clips[0])
    expect(monitor().textContent).toContain(oldest.name)
    expect(clips[0].getAttribute('aria-pressed')).toBe('true')
    expect(expandedCount()).toBe(0)
  })

  it('모니터의 이전 버튼은 하나 더 오래된 프로젝트로 넘긴다', () => {
    render(<App />)
    const index = projects.findIndex((project) => project.id === featuredProjectId(projects))
    fireEvent.click(within(monitor()).getByRole('button', { name: '이전 프로젝트' }))
    expect(monitor().textContent).toContain(projects[index + 1].name)
  })

  it('모니터의 기록 링크를 누르면 그 기록이 펼쳐진다', () => {
    render(<App />)
    const id = featuredProjectId(projects)
    fireEvent.click(within(monitor()).getByRole('link', { name: /기록.*보기$/ }))
    expect(entryButton(id).getAttribute('aria-expanded')).toBe('true')
  })

  it('기록을 펼치면 그 프로젝트가 모니터에도 뜬다', () => {
    render(<App />)
    const { id } = projects.at(-2)
    fireEvent.click(entryButton(id))
    expect(monitor().textContent).toContain(byName(id))
  })

  it('실제 기록을 전부 펼쳐도 React 경고나 오류가 없다', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<App />)
    for (const project of projects) fireEvent.click(entryButton(project.id))
    expect(expandedCount()).toBe(projects.length)
    expect(errors.mock.calls.map((call) => String(call[0]))).toEqual([])
    errors.mockRestore()
  })

  it('어두운 화면 버튼은 테마를 바꾸고 선택을 저장한다', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '어두운 화면' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')
    fireEvent.click(screen.getByRole('button', { name: '어두운 화면' }))
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
