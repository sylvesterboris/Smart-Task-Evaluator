'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { redirect } from 'next/navigation'

export async function processPayment() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Mock payment processing
  const adminSupabase = createAdminClient()
  const { error } = await adminSupabase
    .from('payments')
    .insert({
      user_id: user.id,
      amount: 500, // $5.00 in cents
      status: 'succeeded',
    })

  if (error) {
    console.error('Payment Error:', error)
    redirect('/payment?error=Payment failed')
  }

  redirect('/dashboard?success=Payment successful')
}
