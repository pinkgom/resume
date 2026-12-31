import { TRACKS } from '../utils/career'
import LedgerEntry from './LedgerEntry'
import { Close } from './icons'
import { SECTION_TITLE, WRAP } from './layout'
import { TRACK_BG } from './trackStyles'

const CHIP =
  'tone inline-flex h-11 items-center gap-2 rounded-lg border border-rule px-3 text-sm hover:bg-raised aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper md:h-9'

const Ledger = ({
  projects,
  filter,
  filterLabel,
  trackCounts,
  openIds,
  onToggle,
  onPickTrack,
  onPickTech,
  onClearFilter,
  today,
}) => (
  <section id="ledger" aria-labelledby="ledger-title" className={`${WRAP} py-12 md:py-16`}>
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      {/* 기술로 걸러 보면 App이 이 제목으로 포커스를 옮긴다 */}
      <h2 id="ledger-title" tabIndex={-1} className={SECTION_TITLE}>
        기록 {projects.length}건
        {filterLabel && <span className="font-sans text-base font-normal text-ink-soft">, {filterLabel}</span>}
      </h2>
      <div role="group" aria-label="역할로 걸러 보기" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!filter.track && !filter.tech} onClick={onClearFilter} className={CHIP}>
          전체
        </button>
        {TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            aria-pressed={filter.track === track.id}
            onClick={() => onPickTrack(track.id)}
            className={CHIP}
          >
            <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-sm ${TRACK_BG[track.id]}`} />
            {track.label} <span className="text-[0.8125rem] tabular-nums opacity-70">{trackCounts[track.id]}</span>
          </button>
        ))}
        {filter.tech && (
          <button
            type="button"
            aria-pressed="true"
            aria-label={`${filter.tech} 조건 해제`}
            onClick={() => onPickTech(filter.tech)}
            className={CHIP}
          >
            {filter.tech}
            <Close />
          </button>
        )}
      </div>
    </div>

    {projects.length === 0 ? (
      <p className="mt-6 border-y border-rule py-8">
        조건에 맞는 기록이 없습니다.{' '}
        <button type="button" onClick={onClearFilter} className="text-link">
          전체 보기
        </button>
      </p>
    ) : (
      <ol className="mt-6 border-b border-rule">
        {projects.map((project) => (
          <LedgerEntry
            key={project.id}
            project={project}
            open={openIds.has(project.id)}
            onToggle={onToggle}
            onPickTech={onPickTech}
            today={today}
          />
        ))}
      </ol>
    )}
  </section>
)

export default Ledger
