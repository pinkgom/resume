import { useState } from 'react'
import { TRACKS, formatPeriod, projectImages, roleTracks } from '../utils/career'
import { ChevronLeft, ChevronRight } from './icons'
import { TRACK_BG } from './trackStyles'

const TRACK_LABEL = Object.fromEntries(TRACKS.map((track) => [track.id, track.label]))
const STEP =
  'tone inline-grid h-11 w-11 place-items-center rounded-lg hover:bg-raised disabled:opacity-35 disabled:hover:bg-transparent md:h-9 md:w-9'

// 편집실의 프로그램 모니터. 타임라인에서 고른 프로젝트의 실제 화면을 크게 보여 준다.
const Monitor = ({ project, neighbors, onSelect, onOpen, today }) => {
  const [failed, setFailed] = useState(() => new Set())
  const shots = projectImages(project).filter((image) => !failed.has(image.src))
  const shot = shots[0]
  const period = formatPeriod(project.period, today)
  const { tracks } = roleTracks(project.role)

  return (
    <figure aria-label="프로젝트 화면" className="rounded-xl border border-rule bg-surface p-2">
      <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded bg-well">
        {shot ? (
          <img
            key={shot.src}
            src={shot.src}
            alt={shot.title || project.name}
            onError={() => setFailed((current) => new Set(current).add(shot.src))}
            className="monitor-shot max-h-full max-w-full"
          />
        ) : (
          <div className="self-end justify-self-start p-6 text-well-ink md:p-8">
            <p className="font-serif text-[clamp(1.25rem,2.2vw,1.875rem)] font-semibold leading-[1.35] [text-wrap:balance]">
              {project.name}
            </p>
            <p className="mt-2 text-sm tabular-nums text-well-soft">{period} · 남아 있는 화면 자료가 없습니다</p>
          </div>
        )}
      </div>

      <figcaption className="grid grid-cols-1 items-center gap-x-4 gap-y-1 px-2 pb-1 pt-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <p aria-live="polite" className="font-semibold leading-[1.45]">
          {project.name}
        </p>
        <p className="-ml-2 flex items-center gap-1 md:row-span-2 md:ml-0">
          <button
            type="button"
            aria-label="이전 프로젝트"
            disabled={!neighbors.older}
            onClick={() => onSelect(neighbors.older)}
            className={STEP}
          >
            <ChevronLeft />
          </button>
          <span className="min-w-[3.5rem] text-center text-[0.8125rem] tabular-nums text-ink-soft">
            {neighbors.position} / {neighbors.total}
          </span>
          <button
            type="button"
            aria-label="다음 프로젝트"
            disabled={!neighbors.newer}
            onClick={() => onSelect(neighbors.newer)}
            className={STEP}
          >
            <ChevronRight />
          </button>
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-ink-soft">
          <span className="tabular-nums">{period}</span>
          {tracks.map((trackId) => (
            <span key={trackId} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${TRACK_BG[trackId]}`} />
              {TRACK_LABEL[trackId]}
            </span>
          ))}
        </p>
        <p className="col-span-full mt-1 text-sm">
          <a href={`#${project.id}`} onClick={() => onOpen(project.id)} className="text-link">
            {shots.length > 1 ? `기록과 화면 ${shots.length}장 보기` : '기록 보기'}
          </a>
        </p>
      </figcaption>
    </figure>
  )
}

export default Monitor
