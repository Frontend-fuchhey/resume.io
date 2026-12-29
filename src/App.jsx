import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Landing } from './components/landing/Landing'
import { TemplatesPage } from './components/pages/TemplatesPage'
import { ResumesPage } from './components/pages/ResumesPage'
import AiChatPage from './components/ai/AiChatPage'
import { Wizard } from './components/wizard/Wizard'
import { EditorScreen } from './components/editor/EditorScreen'
import { navigate, usePath } from './lib/router'

const TITLES = {
  '/': 'ResumeWave | Free Resume Builder with ATS-Friendly Templates',
  '/templates': 'Resume Templates | ResumeWave',
  '/resumes': 'My Resumes | ResumeWave',
  '/ai': 'AI Resume Draft | ResumeWave',
  '/new': 'New Resume | ResumeWave',
  '/editor': 'Resume Editor | ResumeWave',
}

export default function App() {
  const raw = usePath().replace(/\/+$/, '') || '/'
  const path = TITLES[raw] ? raw : '/'

  useEffect(() => {
    document.title = TITLES[path]
  }, [path])

  return (
    <motion.div key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }} className="min-h-screen">
      {path === '/' && <Landing />}
      {path === '/templates' && <TemplatesPage />}
      {path === '/resumes' && <ResumesPage />}
      {path === '/ai' && <AiChatPage />}
      {path === '/new' && <Wizard onFinish={() => navigate('/editor')} onExit={() => navigate('/')} />}
      {path === '/editor' && <EditorScreen onHome={() => navigate('/')} />}
    </motion.div>
  )
}
