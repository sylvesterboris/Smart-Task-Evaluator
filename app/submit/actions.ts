'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function submitTask(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const content = formData.get('content') as string

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: user.id,
      content,
      status: 'pending',
    })
    .select()
    .single()

  if (error) {
    console.error(error)
    redirect('/submit?error=Could not submit task')
  }

  // Trigger evaluation (async or sync? Plan says API route, but we can call function here or redirect)
  // For now, redirect to report page which will trigger evaluation or show pending state
  redirect(`/report/${data.id}`)
}
