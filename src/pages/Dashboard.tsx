import { useMemo } from 'react'
import { FileText, CalendarDays, Loader2 } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useKnowledgeData } from '@/context/KnowledgeDataContext'
import type { DashboardStats, CategoryDistribution, PostTrend } from '@/types'

const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#14b8a6']

export function Dashboard() {
  const { items, categories, loading } = useKnowledgeData()

  const stats: DashboardStats = useMemo(() => {
    const published = items.filter(i => i.publishState === 'Published')
    const now = new Date()
    const thisMonth = published.filter(i => {
      const d = new Date(i.knowledgeDate)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })

    return {
      publishedCount: published.length,
      thisMonthCount: thisMonth.length,
    }
  }, [items])

  const categoryDistribution: CategoryDistribution[] = useMemo(() => {
    const published = items.filter(i => i.publishState === 'Published')
    const counts: Record<string, number> = {}
    published.forEach(item => {
      counts[item.categoryId] = (counts[item.categoryId] || 0) + 1
    })
    return categories
      .filter(c => counts[c.id])
      .map(c => ({
        categoryName: c.categoryName,
        count: counts[c.id],
        colorToken: c.colorToken,
      }))
  }, [items, categories])

  const postTrends: PostTrend[] = useMemo(() => {
    const published = items.filter(i => i.publishState === 'Published')
    const counts: Record<string, number> = {}
    published.forEach(item => {
      const date = item.knowledgeDate.slice(0, 10)
      counts[date] = (counts[date] || 0) + 1
    })
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }))
  }, [items])

  if (loading && items.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>データを読み込み中...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">公開中 Knowledge</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.publishedCount}</div>
            <p className="text-xs text-muted-foreground">件</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">今月の投稿数</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.thisMonthCount}</div>
            <p className="text-xs text-muted-foreground">件</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">投稿件数推移</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={postTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => value.slice(5)}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" name="投稿数" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">カテゴリ割合</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="categoryName"
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {categoryDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
