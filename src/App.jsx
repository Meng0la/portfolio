import { MotionConfig } from 'framer-motion'
import { LangProvider, useT } from './i18n'
import Nav from './components/Nav'
import Hero from './components/Hero'
import { About, Stack, Competencies, Education, Contact } from './components/Sections'
import { Featured, AllProjects, ProjectsProvider } from './components/Projects'
import CaseStudy from './components/CaseStudy'

function SkipLink() {
  const { t } = useT()
  return <a className="skip-link" href="#conteudo">{t.labels.skip}</a>
}

export default function App() {
  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <SkipLink />
        <Nav />
        <main id="conteudo">
          <Hero />
          <ProjectsProvider>
            {({ onOpen }) => (
              <>
                <Featured onOpen={onOpen} />
                <AllProjects onOpen={onOpen} />
              </>
            )}
          </ProjectsProvider>
          <About />
          <Stack />
          <CaseStudy />
          <Competencies />
          <Education />
          <Contact />
        </main>
      </MotionConfig>
    </LangProvider>
  )
}
