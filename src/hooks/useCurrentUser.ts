import { useState, useEffect } from 'react'
import { getContext } from '@microsoft/power-apps/app'
import type { CurrentUser } from '@/types'
import { mockCurrentUser } from '@/data/mockData'

const CONTEXT_TIMEOUT_MS = 3000

export function useCurrentUser() {
  const [currentUser, setCurrentUser] = useState<CurrentUser>(mockCurrentUser)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function fetchUser() {
      try {
        setIsLoading(true)
        setError(null)

        // タイムアウト付きで Power Apps SDK からコンテキストを取得
        const contextPromise = getContext()
        const timeoutPromise = new Promise<null>((_, reject) => 
          setTimeout(() => reject(new Error('Context fetch timeout')), CONTEXT_TIMEOUT_MS)
        )

        const context = await Promise.race([contextPromise, timeoutPromise])
        
        if (!isMounted) return

        if (context) {
          console.log('Power Apps Context:', context)
          const { user } = context

          if (user?.fullName || user?.userPrincipalName) {
            setCurrentUser({
              displayName: user.fullName || mockCurrentUser.displayName,
              email: user.userPrincipalName || mockCurrentUser.email,
              id: user.objectId || mockCurrentUser.id,
            })
            console.log('User info from Power Apps SDK:', {
              fullName: user.fullName,
              userPrincipalName: user.userPrincipalName,
              objectId: user.objectId,
            })
          } else {
            console.log('User info not available in context, using mock data')
            setCurrentUser(mockCurrentUser)
          }
        }
      } catch (err) {
        if (!isMounted) return
        // Power Apps 環境外（ローカル開発など）ではエラーになる
        console.log('Power Apps SDK not available, using mock data:', err)
        setCurrentUser(mockCurrentUser)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchUser()

    return () => {
      isMounted = false
    }
  }, [])

  return { currentUser, isLoading, error }
}
