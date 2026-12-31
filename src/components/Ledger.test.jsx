// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Ledger from './Ledger'

const TODAY = new Date(2026, 8, 30)
const FULL = {
  id: 'p_full',
  name: '전체 항목 프로젝트',
  nameEn: 'Full Project',
  period: '2024.01 ~ 2024.12',
  role: 'Project Manager, DevOps',
  description: ['개요 한 줄'],
  tasks: ['업무 한 줄'],
  techStack: 'NodeJs, MySQL',
  images: [],
  links: {},
}
const MINIMAL = { id: 'p_min', name: '최소 항목 프로젝트' }
const UNKNOWN_ROLE = { id: 'p_new', name: '새 역할 프로젝트', period: '미정', role: 'AI Engineer' }
const NO_FILTER = { track: null, tech: null }
const COUNTS = { pm: 1, architect: 0, dev: 0, ops: 1, teach: 0 }
const TWO_SHOTS = [
  { src: 'images/projects/a.jpg', title: '첫 화면' },
  { src: 'images/projects/b.jpg', title: '둘째 화면' },
]

// jsdom은 제목 안의 조건 글자를 블록으로 보고 이름에 공백을 끼워 넣으므로 글자 그대로 비교한다
const headingText = () => screen.getByRole('heading', { name: /^기록 \d+건/ }).textContent

const renderLedger = (props = {}) => {
  const handlers = { onToggle: vi.fn(), onClearFilter: vi.fn(), onPickTech: vi.fn(), onPickTrack: vi.fn() }
  render(
    <Ledger
      projects={[FULL, MINIMAL]}
      filter={NO_FILTER}
      filterLabel=""
      trackCounts={COUNTS}
      openIds={new Set()}
      today={TODAY}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

afterEach(cleanup)

describe('Ledger', () => {
  it('건수와 접힌 행을 보여 준다', () => {
    renderLedger()
    expect(screen.getByRole('heading', { name: '기록 2건' })).toBeTruthy()
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(2)
    expect(screen.getByText('2024.01 – 2024.12')).toBeTruthy()
  })

  it('걸러 보지 않을 때는 "전체"가 눌린 상태다', () => {
    renderLedger()
    expect(screen.getByRole('button', { name: '전체' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'PM 1' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('역할 버튼은 그 역할의 건수를 적고, 누르면 트랙 id를 넘긴다', () => {
    const { onPickTrack } = renderLedger()
    for (const name of ['PM 1', '아키텍트 0', '개발 0', '운영 1', '강의 0']) {
      expect(screen.getByRole('button', { name })).toBeTruthy()
    }
    fireEvent.click(screen.getByRole('button', { name: '운영 1' }))
    expect(onPickTrack).toHaveBeenCalledWith('ops')
  })

  it('걸러 보는 역할은 눌린 상태로 표시한다', () => {
    renderLedger({ filter: { track: 'ops', tech: null }, filterLabel: '운영 트랙' })
    expect(screen.getByRole('button', { name: '운영 1' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: '전체' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('걸러 보는 기술은 해제하는 버튼으로 보여 준다', () => {
    const { onPickTech } = renderLedger({ filter: { track: null, tech: 'LLM' }, filterLabel: 'LLM' })
    fireEvent.click(screen.getByRole('button', { name: 'LLM 조건 해제' }))
    expect(onPickTech).toHaveBeenCalledWith('LLM')
  })

  it('"전체"를 누르면 걸러 보기를 해제한다', () => {
    const { onClearFilter } = renderLedger({ filter: { track: 'dev', tech: null }, filterLabel: '개발 트랙' })
    expect(headingText()).toBe('기록 2건, 개발 트랙')
    fireEvent.click(screen.getByRole('button', { name: '전체' }))
    expect(onClearFilter).toHaveBeenCalled()
  })

  it('행을 누르면 그 프로젝트 id를 넘긴다', () => {
    const { onToggle } = renderLedger()
    fireEvent.click(screen.getByRole('button', { name: /전체 항목 프로젝트/ }))
    expect(onToggle).toHaveBeenCalledWith('p_full')
  })

  it('펼친 행은 내용이 있는 항목만 보여 준다', () => {
    renderLedger({ openIds: new Set(['p_full']) })
    expect(screen.getByRole('button', { name: /전체 항목 프로젝트/ }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('개요 한 줄')).toBeTruthy()
    expect(screen.getByText('업무 한 줄')).toBeTruthy()
    expect(screen.getByText('기술')).toBeTruthy()
    expect(screen.queryByText('화면')).toBeNull()
    expect(screen.queryByText('링크')).toBeNull()
  })

  it('펼친 행의 기술을 누르면 그 기술 이름을 넘긴다', () => {
    const { onPickTech } = renderLedger({ openIds: new Set(['p_full']) })
    fireEvent.click(screen.getByRole('button', { name: 'NodeJs' }))
    expect(onPickTech).toHaveBeenCalledWith('NodeJs')
  })

  it('화면이 있는 기록은 접힌 행에도 첫 화면을 작게 보여 준다', () => {
    renderLedger({ projects: [{ ...FULL, images: TWO_SHOTS }] })
    const row = screen.getByRole('button', { name: /전체 항목 프로젝트/ })
    expect(row.querySelector('img').getAttribute('src')).toBe('images/projects/a.jpg')
  })

  it('링크와 화면이 있으면 보여 준다', () => {
    const project = {
      ...FULL,
      images: [TWO_SHOTS[0]],
      links: { blog: ['https://brunch.co.kr/@a/1', 'https://brunch.co.kr/@a/2'], website: 'https://example.com' },
    }
    renderLedger({ projects: [project], openIds: new Set(['p_full']) })
    expect(screen.getByRole('button', { name: '첫 화면 크게 보기' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '블로그 글 2' }).getAttribute('href')).toBe('https://brunch.co.kr/@a/2')
    expect(screen.getByRole('link', { name: '웹사이트' }).getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('화면이 여러 장이면 작은 화면을 눌러 큰 화면을 바꾼다', () => {
    renderLedger({ projects: [{ ...FULL, images: TWO_SHOTS }], openIds: new Set(['p_full']) })
    expect(screen.getByRole('button', { name: '첫 화면 크게 보기' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '첫 화면' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: '둘째 화면' }))
    expect(screen.getByRole('button', { name: '둘째 화면 크게 보기' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '둘째 화면' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('불러오지 못한 이미지는 숨긴다', () => {
    const project = { ...FULL, images: [{ src: 'images/projects/missing.jpg', title: '없는 화면' }] }
    renderLedger({ projects: [project], openIds: new Set(['p_full']) })
    fireEvent.error(screen.getByRole('button', { name: '없는 화면 크게 보기' }).querySelector('img'))
    expect(screen.queryByRole('button', { name: '없는 화면 크게 보기' })).toBeNull()
    expect(screen.queryByText('화면')).toBeNull()
    expect(document.querySelector('img')).toBeNull()
  })

  it('항목이 거의 없는 프로젝트도 펼칠 수 있다', () => {
    renderLedger({ openIds: new Set(['p_min']) })
    expect(screen.getByRole('button', { name: /최소 항목 프로젝트/ }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByText('개요')).toBeNull()
    expect(screen.queryByText('기술')).toBeNull()
  })

  it('해석 못 한 기간은 적힌 그대로, 분류 안 되는 역할은 표시 없이 보여 준다', () => {
    renderLedger({ projects: [UNKNOWN_ROLE] })
    expect(screen.getByText('미정')).toBeTruthy()
    expect(screen.getByRole('button', { name: /새 역할 프로젝트/ })).toBeTruthy()
  })

  it('개요가 문자열이어도 보여 준다', () => {
    renderLedger({ projects: [{ ...FULL, description: '문자열 개요' }], openIds: new Set(['p_full']) })
    expect(screen.getByText('문자열 개요')).toBeTruthy()
  })

  it('조건에 맞는 기록이 없으면 안내하고 전체 보기를 권한다', () => {
    const { onClearFilter } = renderLedger({
      projects: [],
      filter: { track: 'teach', tech: 'LLM' },
      filterLabel: '강의 트랙, LLM',
    })
    expect(headingText()).toBe('기록 0건, 강의 트랙, LLM')
    expect(screen.getByText('조건에 맞는 기록이 없습니다.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '전체 보기' }))
    expect(onClearFilter).toHaveBeenCalled()
  })
})
