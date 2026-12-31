// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Intro from './Intro'

const TODAY = new Date(2026, 11, 31)
const PERSON = {
  title: 'AI Engineer / Project Manager',
  intro: '시스템을 설계하고 만듭니다. 2002년에 시작해 지금은 AI 서비스를 개발합니다.',
  email: 'someone@example.com',
  blog: 'https://example.com/blog',
}
const RECENT = [
  { id: 'a', name: '프로젝트 A', period: '2026.12 - 2026.12' },
  { id: 'b', name: '프로젝트 B', period: '2026.10 - 2026.12' },
]

const renderIntro = (props = {}) => {
  const onSelect = vi.fn()
  render(<Intro personalInfo={PERSON} recent={RECENT} selectedId="a" onSelect={onSelect} today={TODAY} {...props} />)
  return onSelect
}

afterEach(cleanup)

describe('Intro', () => {
  it('소개의 첫 문장을 머리글로, 나머지를 본문으로 보여 준다', () => {
    renderIntro()
    expect(screen.getByText('시스템을 설계하고 만듭니다.')).toBeTruthy()
    expect(screen.getByText('2002년에 시작해 지금은 AI 서비스를 개발합니다.')).toBeTruthy()
  })

  it('직함을 쉼표로 이어 보여 준다', () => {
    renderIntro()
    expect(screen.getByText('AI Engineer, Project Manager')).toBeTruthy()
  })

  it('최근 작업을 고르면 그 프로젝트 id를 넘긴다', () => {
    const onSelect = renderIntro()
    fireEvent.click(screen.getByRole('button', { name: /프로젝트 B/ }))
    expect(onSelect).toHaveBeenCalledWith('b')
  })

  it('모니터에 올라가 있는 최근 작업은 눌린 상태로 표시한다', () => {
    renderIntro()
    expect(screen.getByRole('button', { name: /프로젝트 A/ }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /프로젝트 B/ }).getAttribute('aria-pressed')).toBe('false')
  })

  it('최근 작업이 없으면 그 제목도 없다', () => {
    renderIntro({ recent: [] })
    expect(screen.queryByText('최근 작업')).toBeNull()
  })

  it('이메일과 브런치 링크를 보여 준다', () => {
    renderIntro()
    expect(screen.getByRole('link', { name: 'someone@example.com' }).getAttribute('href')).toBe('mailto:someone@example.com')
    expect(screen.getByRole('link', { name: '브런치에서 글 읽기' }).getAttribute('rel')).toBe('noopener noreferrer')
  })
})
