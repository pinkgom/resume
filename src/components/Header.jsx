import ThemeToggle from './ThemeToggle'
import { WRAP } from './layout'

const SECTIONS = [
  { href: '#ledger', label: '기록' },
  { href: '#tech', label: '기술' },
  { href: '#contact', label: '연락' },
]

const Header = ({ personalInfo, dark, onToggleTheme }) => (
  <header className={`${WRAP} flex h-16 items-center justify-between`}>
    <div className="flex items-center gap-3">
      <img
        src={personalInfo.profileImage}
        alt=""
        width="32"
        height="32"
        className="h-8 w-8 shrink-0 rounded-full object-cover"
      />
      <h1 className="font-serif text-xl font-bold leading-none">{personalInfo.name}</h1>
      <span className="hidden text-sm text-ink-soft sm:inline">{personalInfo.nameEn}</span>
    </div>
    <nav aria-label="섹션 이동" className="flex items-center gap-1 text-sm">
      {SECTIONS.map(({ href, label }) => (
        <a key={href} href={href} className="tone rounded-lg px-2 py-3 hover:bg-raised md:px-3 md:py-2">
          {label}
        </a>
      ))}
      <ThemeToggle dark={dark} onToggle={onToggleTheme} />
    </nav>
  </header>
)

export default Header
