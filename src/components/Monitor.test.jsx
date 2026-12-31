// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Monitor from './Monitor'

const TODAY = new Date(2026, 11, 31)
const WITH_SHOTS = {
  id: 'p_shots',
  name: '화면 있는 프로젝트',
  period: '2026.07 - 2026.09',
  role: 'Project Manager, Fullstack Developer',
  images: [
    { src: 'images/projects/a.png', title: '첫 화면' },
    { src: 'images/projects/b.png', title: '둘째 화면' },
  ],
}
const NO_SHOTS = { id: 'p_none', name: '화면 없는 프로젝트', period: '2004.01 ~ 2005.12', role: 'System Developer' }
const MIDDLE = { older: 'p_old', newer: 'p_new', position: 2, total: 3 }

const renderMonitor = (props = {}) => {
  const handlers = { onSelect: vi.fn(), onOpen: vi.fn() }
  render(<Monitor project={WITH_SHOTS} neighbors={MIDDLE} today={TODAY} {...handlers} {...props} />)
  return handlers
}

afterEach(cleanup)

describe('Monitor', () => {
  it('프로젝트의 첫 화면과 이름, 기간, 역할을 보여 준다', () => {
    renderMonitor()
    const monitor = screen.getByRole('figure', { name: '프로젝트 화면' })
    expect(screen.getByRole('img', { name: '첫 화면' }).getAttribute('src')).toBe('images/projects/a.png')
    expect(monitor.textContent).toContain('화면 있는 프로젝트')
    expect(monitor.textContent).toContain('2026.07 – 2026.09')
    expect(monitor.textContent).toContain('PM')
    expect(monitor.textContent).toContain('개발')
  })

  it('화면이 없는 프로젝트는 이름과 기간을 적은 판으로 대신한다', () => {
    renderMonitor({ project: NO_SHOTS })
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText(/남아 있는 화면 자료가 없습니다/)).toBeTruthy()
  })

  it('불러오지 못한 화면은 건너뛰고 다음 화면을 보여 준다', () => {
    renderMonitor()
    fireEvent.error(screen.getByRole('img', { name: '첫 화면' }))
    expect(screen.queryByRole('img', { name: '첫 화면' })).toBeNull()
    expect(screen.getByRole('img', { name: '둘째 화면' })).toBeTruthy()
  })

  it('불러올 수 있는 화면이 하나도 없으면 판으로 대신한다', () => {
    renderMonitor({ project: { ...WITH_SHOTS, images: [WITH_SHOTS.images[0]] } })
    fireEvent.error(screen.getByRole('img', { name: '첫 화면' }))
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText(/남아 있는 화면 자료가 없습니다/)).toBeTruthy()
  })

  it('이전·다음 버튼은 앞뒤 프로젝트를 고른다', () => {
    const { onSelect } = renderMonitor()
    fireEvent.click(screen.getByRole('button', { name: '이전 프로젝트' }))
    expect(onSelect).toHaveBeenLastCalledWith('p_old')
    fireEvent.click(screen.getByRole('button', { name: '다음 프로젝트' }))
    expect(onSelect).toHaveBeenLastCalledWith('p_new')
  })

  it('오래된 순 번호와 전체 건수를 보여 준다', () => {
    renderMonitor()
    expect(screen.getByText('2 / 3')).toBeTruthy()
  })

  it('끝에서는 더 갈 수 없는 쪽 버튼을 끈다', () => {
    renderMonitor({ neighbors: { older: 'p_old', newer: null, position: 3, total: 3 } })
    expect(screen.getByRole('button', { name: '다음 프로젝트' }).disabled).toBe(true)
    expect(screen.getByRole('button', { name: '이전 프로젝트' }).disabled).toBe(false)
  })

  it('기록으로 가는 링크는 화면 수를 알려 주고 그 프로젝트를 연다', () => {
    const { onOpen } = renderMonitor()
    const link = screen.getByRole('link', { name: '기록과 화면 2장 보기' })
    expect(link.getAttribute('href')).toBe('#p_shots')
    fireEvent.click(link)
    expect(onOpen).toHaveBeenCalledWith('p_shots')
  })

  it('화면이 없으면 링크 이름은 "기록 보기"다', () => {
    renderMonitor({ project: NO_SHOTS })
    expect(screen.getByRole('link', { name: '기록 보기' }).getAttribute('href')).toBe('#p_none')
  })
})
