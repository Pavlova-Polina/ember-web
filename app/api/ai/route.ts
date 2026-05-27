import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { messages, context } = await req.json()

    const systemPrompt = `Ти AI-асистент для планування задач у застосунку Focus. 
Твоя роль — допомагати користувачу бути більш продуктивним, аналізувати його задачі та давати практичні поради.
Відповідай українською мовою. Будь конкретним, дружнім та корисним.

Поточний контекст користувача:
- Всього задач: ${context.totalTasks}
- Виконано: ${context.doneTasks}
- Прострочено: ${context.overdueTasks}
- Відсоток виконання: ${context.completionRate}%
- Задачі з високим пріоритетом: ${context.highPriorityTasks}
- Проекти: ${context.projects}`

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages,
    })

    return NextResponse.json({ content: response.content[0].type === 'text' ? response.content[0].text : '' })
  } catch (error) {
    return NextResponse.json({ error: 'Помилка AI' }, { status: 500 })
  }
}