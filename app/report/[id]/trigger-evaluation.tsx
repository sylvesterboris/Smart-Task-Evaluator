'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function TriggerEvaluation({ taskId }: { taskId: string }) {
  const router = useRouter()

  useEffect(() => {
    const evaluate = async () => {
      try {
        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ taskId }),
        })
        
        if (res.ok) {
          router.refresh()
        }
      } catch (error) {
        console.error('Evaluation trigger failed', error)
      }
    }

    // Initial trigger
    evaluate()

    // Poll for updates every 3 seconds
    const interval = setInterval(() => {
      router.refresh()
    }, 3000)

    return () => clearInterval(interval)
  }, [taskId, router])

  return (
    <div className="mt-6">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
    </div>
  )
}
