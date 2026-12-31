import { useState } from 'react'
import { TRACKS, formatPeriod, linkItems, projectImages, roleTracks, splitTech, toList } from '../utils/career'
import ImageViewer from './ImageViewer'
import { ChevronDown } from './icons'
import { TRACK_BG } from './trackStyles'

const TRACK_LABEL = Object.fromEntries(TRACKS.map((track) => [track.id, track.label]))
const SHOT = 'rounded border border-rule bg-well object-cover object-left-top'

const Detail = ({ title, children }) => (
  <div>
    <h4 className="mb-1 text-[0.8125rem] font-medium text-ink-soft">{title}</h4>
    {children}
  </div>
)

const Lines = ({ items }) => (
  <ul className="list-disc space-y-1 pl-5 text-[0.9375rem]">
    {items.map((line, index) => (
      <li key={index}>{line}</li>
    ))}
  </ul>
)

const LedgerEntry = ({ project, open, onToggle, onPickTech, today }) => {
  const [failed, setFailed] = useState(() => new Set())
  const [picked, setPicked] = useState(0)
  const [viewing, setViewing] = useState(null)

  const panelId = `${project.id}-detail`
  const { tracks } = roleTracks(project.role)
  const description = toList(project.description)
  const tasks = toList(project.tasks)
  const techs = splitTech(project.techStack)
  const images = projectImages(project).filter((image) => !failed.has(image.src))
  const links = linkItems(project.links)
  // 고른 화면이 실패해 빠지면 남은 화면 중 마지막을 보여 준다
  const current = Math.min(picked, images.length - 1)
  const titleOf = (image) => image.title || project.name
  const hide = (src) => setFailed((before) => new Set(before).add(src))

  return (
    <li id={project.id} className="border-t border-rule">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(project.id)}
          className="tone grid w-full grid-cols-[minmax(0,1fr)_5rem_1.125rem] items-center gap-x-3 gap-y-1 py-4 text-left hover:bg-surface md:min-h-[6.5rem] md:grid-cols-[9.5rem_minmax(0,1fr)_7rem_1.125rem] md:gap-x-6 md:px-2"
        >
          <span className="col-span-full text-sm tabular-nums text-ink-soft md:col-span-1 md:self-start md:pt-0.5">
            {formatPeriod(project.period, today)}
          </span>
          <span>
            <span className="block font-semibold leading-[1.45] md:text-lg">{project.name}</span>
            {project.nameEn && <span className="block text-sm leading-normal text-ink-soft">{project.nameEn}</span>}
            {tracks.length > 0 && (
              <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[0.8125rem] text-ink-soft">
                {tracks.map((trackId) => (
                  <span key={trackId} className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${TRACK_BG[trackId]}`} />
                    {TRACK_LABEL[trackId]}
                  </span>
                ))}
              </span>
            )}
          </span>
          {images.length > 0 ? (
            <img
              src={images[0].src}
              alt=""
              loading="lazy"
              width="112"
              height="70"
              onError={() => hide(images[0].src)}
              className={`h-[3.125rem] w-20 md:h-[4.375rem] md:w-28 ${SHOT}`}
            />
          ) : (
            <span />
          )}
          <ChevronDown className={`chevron text-ink-soft ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>

      {open && (
        <div
          id={panelId}
          className={`grid gap-6 pb-8 md:pb-10 md:pl-[11.5rem] md:pr-2 ${
            images.length > 0 ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12' : ''
          }`}
        >
          <div className="max-w-[68ch] space-y-6">
            {description.length > 0 && (
              <Detail title="개요">
                <Lines items={description} />
              </Detail>
            )}
            {tasks.length > 0 && (
              <Detail title="주요 업무">
                <Lines items={tasks} />
              </Detail>
            )}
            {techs.length > 0 && (
              <Detail title="기술">
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem]">
                  {techs.map((name) => (
                    <li key={name}>
                      <button type="button" onClick={() => onPickTech(name)} className="text-link">
                        {name}
                      </button>
                    </li>
                  ))}
                </ul>
              </Detail>
            )}
            {links.length > 0 && (
              <Detail title="링크">
                <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
                  {links.map(({ label, url }, index) => (
                    <li key={index}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="text-link">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Detail>
            )}
          </div>

          {images.length > 0 && (
            // 긴 글을 읽는 동안 화면이 옆에 머문다
            <div className="order-first self-start lg:sticky lg:top-4 lg:order-none">
              <h4 className="sr-only">화면</h4>
              <button
                type="button"
                onClick={() => setViewing(current)}
                aria-label={`${titleOf(images[current])} 크게 보기`}
                className="grid aspect-[16/10] w-full cursor-zoom-in place-items-center overflow-hidden rounded-lg bg-well"
              >
                <img
                  src={images[current].src}
                  alt=""
                  loading="lazy"
                  onError={() => hide(images[current].src)}
                  className="max-h-full max-w-full"
                />
              </button>
              <p className="mt-2 min-h-[1.5rem] text-sm text-ink-soft">
                {images[current].title}
                {images.length > 1 && (
                  <span className="ml-2 tabular-nums">
                    {current + 1} / {images.length}
                  </span>
                )}
              </p>
              {images.length > 1 && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {images.map((image, index) => (
                    <li key={`${index}-${image.src}`}>
                      <button
                        type="button"
                        aria-pressed={index === current}
                        aria-label={titleOf(image)}
                        onClick={() => setPicked(index)}
                        className="block rounded aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-ink"
                      >
                        <img
                          src={image.src}
                          alt=""
                          loading="lazy"
                          width="72"
                          height="45"
                          onError={() => hide(image.src)}
                          className={`h-[2.8125rem] w-[4.5rem] ${SHOT}`}
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {viewing !== null && images[viewing] && (
        <ImageViewer images={images} index={viewing} onChange={setViewing} onClose={() => setViewing(null)} />
      )}
    </li>
  )
}

export default LedgerEntry
