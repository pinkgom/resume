import { Moon, Sun } from './icons'

const ThemeToggle = ({ dark, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={dark}
    aria-label="어두운 화면"
    className="tone inline-grid h-11 w-11 place-items-center rounded-lg hover:bg-raised md:h-9 md:w-9"
  >
    {dark ? <Sun /> : <Moon />}
  </button>
)

export default ThemeToggle
