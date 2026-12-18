import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Quiz, Attempt, Program } from '@/models'
import { gradeAnswers, escapeRegex, studyStreak } from '@/lib/assessment'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const {
    quizId,
    submissionId,
    programCode: rawCode,
    candidateName: rawName,
    answers: rawAnswers,
    timeTakenSeconds,
  } = body

  if (typeof quizId !== 'string' || !/^[a-f\d]{24}$/i.test(quizId) ||
      typeof rawCode !== 'string' || !rawCode.trim() || rawCode.length > 80 ||
      typeof rawName !== 'string' || !rawName.trim() || rawName.length > 100 ||
      !Array.isArray(rawAnswers) ||
      (submissionId !== undefined && (typeof submissionId !== 'string' || !/^[a-f0-9-]{36}$/i.test(submissionId))) ||
      (timeTakenSeconds !== undefined && (!Number.isFinite(timeTakenSeconds) || timeTakenSeconds < 0))) {
    return NextResponse.json({ error: 'Invalid required fields' }, { status: 400 })
  }
  const programCode = rawCode.trim().toUpperCase()
  await connectDB()
  const [quiz, program] = await Promise.all([Quiz.findById(quizId), Program.findOne({ code: programCode })])
  if (!quiz || quiz.programCode !== programCode || !program) {
    return NextResponse.json({ error: 'Quiz not found for this program' }, { status: 404 })
  }
  const candidateName = program.candidates.find(c => c.name.trim().toLowerCase() === rawName.trim().toLowerCase())?.name || rawName.trim()
  const candidateFilter = { programCode, candidateName: { $regex: new RegExp('^' + escapeRegex(candidateName) + '$', 'i') } }
  let graded
  try { graded = gradeAnswers(quiz.questions, rawAnswers) }
  catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 400 }) }
  const { answers, score, totalQuestions, percentage } = graded

  const attemptData = {
    quizId,
    programCode,
    candidateName,
    difficulty: quiz.difficulty || 'medium',
    answers,
    score,
    totalQuestions,
    percentage,
    timeTakenSeconds: Math.round(timeTakenSeconds || 0),
    submittedAt: new Date(),
  }
  // Retries reuse a submission id, preserving the original result.
  const attempt = submissionId
    ? await Attempt.findOneAndUpdate({ submissionId, quizId, programCode, candidateName }, { $setOnInsert: { ...attemptData, submissionId } }, { upsert: true, new: true })
    : await Attempt.create(attemptData)
  if (!attempt) return NextResponse.json({ error: 'Unable to save attempt' }, { status: 500 })

  // Recalculate per-topic accuracy for this candidate across ALL past attempts
  const allAttempts = await Attempt.find(candidateFilter).lean()

  type TagStats = { correct: number; total: number }
  const tagMap: Record<string, TagStats> = Object.create(null)

  for (const att of allAttempts) {
    for (const ans of att.answers) {
      if (!tagMap[ans.topicTag]) tagMap[ans.topicTag] = { correct: 0, total: 0 }
      tagMap[ans.topicTag].total++
      if (ans.isCorrect) tagMap[ans.topicTag].correct++
    }
  }

  const strengths: string[] = []
  const weaknesses: string[] = []

  for (const [tag, stats] of Object.entries(tagMap)) {
    const pct = (stats.correct / stats.total) * 100
    if (pct >= 80) strengths.push(tag)
    else if (pct < 65) weaknesses.push(tag)
  }

  // Update or auto-register the candidate in the program
  if (program) {
    let candIdx = program.candidates.findIndex(
      (c: { name: string }) => c.name.trim().toLowerCase() === candidateName.trim().toLowerCase()
    )

    const colors = ['#1CB0F6', '#58CC02', '#FFC800', '#CE82FF', '#FF4B4B']

    if (candIdx === -1) {
      const cleanId = candidateName.trim().toLowerCase().replace(/[^a-z0-9]/g, '-') || `user-${Date.now()}`
      program.candidates.push({
        id: cleanId,
        name: candidateName.trim(),
        regNo: `${programCode}-${Math.floor(100 + Math.random() * 900)}`,
        avatarColor: colors[program.candidates.length % colors.length],
        streakDays: 1,
        overallAccuracy: percentage,
        strengths: Array.from(new Set(strengths)),
        weaknesses: Array.from(new Set(weaknesses)),
      })
      candIdx = program.candidates.length - 1
    }

    program.candidates[candIdx].strengths = Array.from(new Set(strengths))
    program.candidates[candIdx].weaknesses = Array.from(new Set(weaknesses))

    const totalPct = allAttempts.reduce((sum, att) => sum + att.percentage, 0)
    program.candidates[candIdx].overallAccuracy = Math.round(totalPct / (allAttempts.length || 1))
    program.candidates[candIdx].streakDays = studyStreak(allAttempts.map(att => att.submittedAt))

    program.markModified('candidates')
    await program.save()
  }

  return NextResponse.json({ attempt, strengths, weaknesses, percentage: attempt.percentage })
}
