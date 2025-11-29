import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY!)

export async function POST(request: Request) {
  const supabase = await createClient()
  const { taskId } = await request.json()

  // User must be logged in to trigger evaluation
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: task } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single()

  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  }

  // Idempotency check: If already evaluated, return success immediately
  if (task.status === 'evaluated') {
    return NextResponse.json({ success: true, message: 'Already evaluated' })
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash-lite',
      generationConfig: {
        maxOutputTokens: 1000,
        responseMimeType: "application/json"
      }
    })

    const prompt = `
      Analyze the following input.
      
      If it is a coding task or code snippet:
      - Evaluate it.
      - Provide a score out of 100.
      - List strengths.
      - List improvements.
      - Return JSON: { "score": number, "strengths": string[], "improvements": string[] }

      If it is a general question or NOT code:
      - Answer the question directly and helpfully.
      - Return JSON: { "score": null, "strengths": ["Your Answer Here"], "improvements": [] }
      
      Input:
      ${task.content}
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    // Clean up markdown code blocks if present (though responseMimeType should handle it)
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim()
    const evaluation = JSON.parse(cleanText)

    // Use admin client to bypass RLS for insert/update
    const adminSupabase = createAdminClient()

    // Parallelize DB operations
    const [insertResult, updateResult] = await Promise.all([
      adminSupabase
        .from('evaluations')
        .insert({
          task_id: taskId,
          score: evaluation.score,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements,
        }),
      adminSupabase
        .from('tasks')
        .update({ status: 'evaluated' })
        .eq('id', taskId)
    ])

    if (insertResult.error) {
      console.error('Insert Error:', insertResult.error)
      throw insertResult.error
    }

    if (updateResult.error) {
      console.error('Update Error:', updateResult.error)
      throw updateResult.error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Evaluation Error:', error)
    return NextResponse.json({ error: 'Failed to evaluate task' }, { status: 500 })
  }
}
