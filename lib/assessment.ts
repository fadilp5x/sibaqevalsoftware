export type GradeQuestion = { options: string[]; correctOptionIndex: number; topicTag: string }
export type GradedAnswer = { questionIndex: number; selectedOption: number; isCorrect: boolean; topicTag: string }

// Never accept correctness or topic tags supplied by the client.
export function gradeAnswers(questions: GradeQuestion[], input: unknown) {
  if (!questions.length || !Array.isArray(input) || input.length > questions.length) {
    throw new Error('Invalid quiz answers')
  }
  const seen = new Set<number>()
  const answers: GradedAnswer[] = []
  for (const answer of input) {
    const q = answer?.questionIndex
    const option = answer?.selectedOption
    if (!Number.isInteger(q) || q < 0 || q >= questions.length || seen.has(q)) {
      throw new Error('Invalid or duplicate question index')
    }
    const question = questions[q]
    if (!Number.isInteger(option) || option < 0 || option >= question.options.length) {
      throw new Error('Invalid answer option')
    }
    seen.add(q)
    answers.push({ questionIndex: q, selectedOption: option, isCorrect: option === question.correctOptionIndex, topicTag: question.topicTag })
  }
  const score = answers.filter(a => a.isCorrect).length
  const totalQuestions = questions.length
  return { answers, score, totalQuestions, percentage: Math.round(score / totalQuestions * 100) }
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Calendar-day streaks in the campus timezone, not the number of submissions.
export function studyStreak(dates: (Date | string)[], now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' })
  const day = (date: Date | string) => {
    const value = new Date(date)
    if (!Number.isFinite(value.getTime())) return NaN
    const parts = formatter.formatToParts(value)
    const get = (type: string) => Number(parts.find(p => p.type === type)?.value)
    return Math.floor(Date.UTC(get('year'), get('month') - 1, get('day')) / 86400000)
  }
  const unique = new Set(dates.map(day).filter(Number.isFinite))
  let cursor = day(now)
  if (!unique.has(cursor)) cursor--
  let streak = 0
  while (unique.has(cursor)) { streak++; cursor-- }
  return streak
}
