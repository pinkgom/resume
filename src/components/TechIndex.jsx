import { splitTechIndex, techSpan } from '../utils/career'
import { SECTION_TITLE, WRAP } from './layout'

const years = ({ firstYear, lastYear }) => {
  if (firstYear === null) return ''
  return firstYear === lastYear ? ` · ${firstYear}` : ` · ${firstYear}–${lastYear}`
}

// startYear부터 endYear 직전까지가 막대의 시간축이다
const TechIndex = ({ techIndex, startYear, endYear, activeTech, onPickTech }) => {
  const activeKey = activeTech ? activeTech.toLowerCase() : null
  const isActive = (tech) => tech.name.toLowerCase() === activeKey
  const { top, rest } = splitTechIndex(techIndex)

  return (
    <section id="tech" aria-labelledby="tech-title" className="border-t border-rule">
      <div className={`${WRAP} py-12 md:py-16`}>
        <h2 id="tech-title" className={SECTION_TITLE}>
          기술 {techIndex.length}개
        </h2>
        <p className="mt-2 max-w-[68ch] text-sm text-ink-soft">
          많이 쓴 순서입니다. 막대는 {startYear}년부터 올해까지의 축에서 그 기술을 처음 쓴 해와 마지막으로 쓴 해를
          잇습니다. 누르면 그 기술을 쓴 기록만 봅니다.
        </p>

        <ul className="mt-6 grid gap-x-14 md:grid-cols-2">
          {top.map((tech) => {
            const span = techSpan(tech, startYear, endYear)
            return (
              <li key={tech.name}>
                <button
                  type="button"
                  aria-pressed={isActive(tech)}
                  onClick={() => onPickTech(tech.name)}
                  className="tone group grid h-11 w-full grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-rule text-left text-sm hover:bg-surface aria-pressed:bg-raised md:h-9 md:grid-cols-[8.5rem_minmax(0,1fr)_7.5rem] md:gap-4 md:px-2"
                >
                  <span className="truncate font-medium">{tech.name}</span>{' '}
                  <span aria-hidden="true" className="relative h-1.5 rounded-full bg-raised group-aria-pressed:bg-rule">
                    {span && (
                      <span
                        data-span
                        className="absolute inset-y-0 min-w-[6px] rounded-full bg-ink-soft"
                        style={{ left: `${span.left}%`, width: `${span.width}%` }}
                      />
                    )}
                  </span>
                  <span className="whitespace-nowrap text-right text-[0.8125rem] tabular-nums text-ink-soft">
                    {tech.count}건{years(tech)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {rest.length > 0 && (
          <>
            <h3 className="mt-8 text-[0.8125rem] font-medium text-ink-soft">그 밖의 기술 {rest.length}개</h3>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {rest.map((tech) => (
                <li key={tech.name}>
                  <button
                    type="button"
                    aria-pressed={isActive(tech)}
                    onClick={() => onPickTech(tech.name)}
                    className="py-1.5 aria-pressed:font-semibold aria-pressed:underline aria-pressed:underline-offset-4 md:py-0"
                  >
                    {tech.name} <span className="text-[0.8125rem] tabular-nums text-ink-soft">{tech.count}건</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}

export default TechIndex
