import { GoogleGenerativeAI } from '@google/generative-ai'
import { Task, PriorityResult } from '@/types'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function prioritizeTasks(tasks: Task[]): Promise<PriorityResult[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  // Usando o caminho explícito do modelo e adicionando um fallback
  let model;
  try {
    model = genAI.getGenerativeModel({ model: 'models/gemini-1.5-flash' });
  } catch (e) {
    model = genAI.getGenerativeModel({ model: 'models/gemini-1.5-pro' });
  }

  const prompt = `
    Você é um assistente de produtividade. Analise as tarefas abaixo e retorne
    um JSON com a priorização de cada uma (score de 0 a 100) e uma justificativa curta.

    Tarefas:
    ${JSON.stringify(tasks.map(t => ({
      id: t.id,
      title: t.title,
      description: t.description,
      due_date: t.due_date,
      current_priority: t.priority
    })))}

    Retorne APENAS um JSON válido seguindo exatamente este formato de array:
    [{ "id": "uuid", "score": 85, "reason": "motivo em pt-BR" }]
  `

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text()
    
    // Busca o início e fim do array JSON
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']') + 1;
    if (start === -1 || end === 0) throw new Error("JSON não encontrado na resposta");
    
    const jsonStr = text.substring(start, end);
    return JSON.parse(jsonStr)
  } catch (error: any) {
    console.error("Erro na integração com Gemini:", error);
    throw new Error(`Erro na IA: ${error.message || 'Falha na comunicação'}`);
  }
}
