const LINK = 'underline underline-offset-4'

const Activities = ({ activities }) => {
  if (activities.length === 0) return null

  return (
    <section id="activities" aria-labelledby="activities-title" className="border-t border-rule">
      <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-8 md:py-12">
        <h2 id="activities-title" className="font-serif text-[1.75rem] font-semibold leading-[1.3]">
          수상·대외 활동
        </h2>
        <ul className="mt-6 border-b border-rule">
          {activities.map((activity, index) => (
            <li
              key={`${index}-${activity.title}`}
              className="grid grid-cols-1 gap-x-6 gap-y-1 border-t border-rule py-3 md:grid-cols-[11rem_1fr_auto] md:items-baseline"
            >
              <span className="text-sm tabular-nums text-ink-soft">
                {[activity.date, activity.kind].filter(Boolean).join(' · ')}
              </span>
              <span>
                <span className="block font-medium">{activity.title}</span>
                {activity.org && <span className="block text-sm text-ink-soft">{activity.org}</span>}
              </span>
              {activity.url && (
                <a href={activity.url} target="_blank" rel="noopener noreferrer" className={`text-sm ${LINK}`}>
                  {activity.linkLabel}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Activities
