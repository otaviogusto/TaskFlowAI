import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prioritizeTasks } from '@/lib/gemini'
import { Task } from '@/types'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { tasks } = body

    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return NextResponse.json({ error: 'No tasks provided' }, { status: 400 })
    }

    // Call Gemini to get prioritization
    const priorities = await prioritizeTasks(tasks as Task[])

    // Update tasks in Supabase
    const updates = priorities.map(async (priority) => {
      return supabase
        .from('tasks')
        .update({ ai_score: priority.score })
        .eq('id', priority.id)
        .eq('user_id', user.id) // Ensure security
    })

    await Promise.all(updates)

    return NextResponse.json({ priorities })
  } catch (error: any) {
    console.error('Error prioritizing tasks:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
