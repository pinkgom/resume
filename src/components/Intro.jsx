import { formatPeriod, splitIntro } from '../utils/career'

const Intro = ({ personalInfo, recent, selectedId, onSelect, today }) => {
  const { lead, rest } = splitIntro(personalInfo.intro)

  return (
    <div>
      {lead && (
        <p className="font-serif text-[clamp(1.75rem,2.7vw,2.375rem)] font-semibold leading-[1.35] tracking-[-0.01em] [text-wrap:balance]">
          {lead}
        </p>
      )}
      {rest && <p className="mt-4 max-w-[34rem]">{rest}</p>}
      <p className="mt-3 max-w-[34rem] text-sm text-ink-soft">
        {String(personalInfo.title ?? '').split(' / ').join(', ')}
      </p>

      {recent.length > 0 && (
        <div className="mt-7">
          <h2 id="recent-title" className="text-sm font-medium">
            최근 작업
          </h2>
          <ul aria-labelledby="recent-title" className="mt-2">
            {recent.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  aria-pressed={project.id === selectedId}
                  onClick={() => onSelect(project.id)}
                  className="tone -mx-2 flex w-[calc(100%+1rem)] items-baseline gap-3 rounded-lg px-2 py-2.5 text-left text-[0.9375rem] leading-normal hover:bg-raised aria-pressed:bg-raised md:py-1.5"
                >
                  <span className="min-w-0 flex-1 truncate">{project.name}</span>{' '}
                  <span className="whitespace-nowrap text-[0.8125rem] tabular-nums text-ink-soft">
                    {formatPeriod(project.period, today)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
        <a href={`mailto:${personalInfo.email}`} className="text-link">
          {personalInfo.email}
        </a>
        <a href={personalInfo.blog} target="_blank" rel="noopener noreferrer" className="text-link">
          브런치에서 글 읽기
        </a>
      </p>
    </div>
  )
}

export default Intro
