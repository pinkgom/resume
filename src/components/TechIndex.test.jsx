// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import TechIndex from './TechIndex'

const INDEX = [
  { name: 'NodeJs', count: 9, firstYear: 2012, lastYear: 2021 },
  { name: 'MySQL', count: 3, firstYear: 2018, lastYear: 2018 },
  { name: 'Redis', count: 1, firstYear: 2020, lastYear: 2020 },
  { name: 'Perl', count: 1, firstYear: null, lastYear: null },
]

const renderIndex = (props = {}) => {
  const onPickTech = vi.fn()
  render(<TechIndex techIndex={INDEX} startYear={2002} endYear={2022} activeTech={null} onPickTech={onPickTech} {...props} />)
  return onPickTech
}

afterEach(cleanup)

describe('TechIndex', () => {
  it('기술의 전체 수를 제목에 적는다', () => {
    renderIndex()
    expect(screen.getByRole('heading', { name: '기술 4개' })).toBeTruthy()
  })

  it('여러 번 쓴 기술은 건수, 사용한 해와 함께 기간 막대로 보여 준다', () => {
    renderIndex()
    const node = screen.getByRole('button', { name: 'NodeJs 9건 · 2012–2021' })
    const bar = node.querySelector('[data-span]')
    expect(bar.style.left).toBe('50%')
    expect(bar.style.width).toBe('50%')
    expect(screen.getByRole('button', { name: 'MySQL 3건 · 2018' })).toBeTruthy()
  })

  it('나머지 기술은 건수만 붙인 목록으로 보여 준다', () => {
    renderIndex()
    expect(screen.getByText('그 밖의 기술 2개')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Redis 1건' }).querySelector('[data-span]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Perl 1건' })).toBeTruthy()
  })

  it('기술을 누르면 그 이름을 넘긴다', () => {
    const onPickTech = renderIndex()
    fireEvent.click(screen.getByRole('button', { name: /^MySQL / }))
    expect(onPickTech).toHaveBeenLastCalledWith('MySQL')
    fireEvent.click(screen.getByRole('button', { name: /^Redis / }))
    expect(onPickTech).toHaveBeenLastCalledWith('Redis')
  })

  it('걸러 보는 기술은 대소문자와 상관없이 눌린 상태로 표시한다', () => {
    renderIndex({ activeTech: 'nodejs' })
    expect(screen.getByRole('button', { name: /^NodeJs / }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /^MySQL / }).getAttribute('aria-pressed')).toBe('false')
  })
})
