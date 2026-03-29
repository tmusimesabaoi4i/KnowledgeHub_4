import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useKnowledgeData } from '@/context/KnowledgeDataContext'

export function Layout() {
  const { error } = useKnowledgeData()

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="ml-64 min-h-screen p-6">
        {error && (
          <div className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}
