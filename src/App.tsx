import { HashRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { SearchKnowledge } from '@/pages/SearchKnowledge'
import { PostKnowledge } from '@/pages/PostKnowledge'
import { KnowledgeDataProvider } from '@/context/KnowledgeDataContext'

function App() {
  return (
    <HashRouter>
      <KnowledgeDataProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="search" element={<SearchKnowledge />} />
            <Route path="post" element={<PostKnowledge />} />
          </Route>
        </Routes>
      </KnowledgeDataProvider>
    </HashRouter>
  )
}

export default App
