import { SECTION_TITLE, WRAP } from './layout'

const Footer = ({ personalInfo }) => (
  <footer id="contact" aria-labelledby="contact-title" className="border-t border-rule">
    <div className={`${WRAP} py-12`}>
      <h2 id="contact-title" className={SECTION_TITLE}>
        연락
      </h2>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <a href={`mailto:${personalInfo.email}`} className="text-link">
            {personalInfo.email}
          </a>
        </li>
        <li>
          <a href={personalInfo.blog} target="_blank" rel="noopener noreferrer" className="text-link">
            브런치에서 글 읽기
          </a>
        </li>
        <li className="text-ink-soft">{personalInfo.location}</li>
      </ul>
      <p className="mt-8 text-[0.8125rem] tabular-nums text-ink-soft">
        © {new Date().getFullYear()} {personalInfo.name}
      </p>
    </div>
  </footer>
)

export default Footer
