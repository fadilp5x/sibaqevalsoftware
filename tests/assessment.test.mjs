import test from 'node:test'
import assert from 'node:assert/strict'
import { gradeAnswers, escapeRegex, studyStreak } from '../lib/assessment.ts'

const questions = [
  { options: ['a', 'b'], correctOptionIndex: 1, topicTag: 'logic' },
  { options: ['a', 'b'], correctOptionIndex: 0, topicTag: 'language' },
]

test('ignores forged correctness and topic tags', () => {
  const result = gradeAnswers(questions, [{ questionIndex: 0, selectedOption: 0, isCorrect: true, topicTag: 'fake' }, { questionIndex: 1, selectedOption: 0 }])
  assert.equal(result.score, 1)
  assert.equal(result.percentage, 50)
  assert.equal(result.answers[0].isCorrect, false)
  assert.equal(result.answers[0].topicTag, 'logic')
})
test('unanswered questions count against overall score', () => {
  assert.equal(gradeAnswers(questions, []).percentage, 0)
  assert.equal(gradeAnswers(questions, [{ questionIndex: 0, selectedOption: 1 }]).percentage, 50)
})
test('rejects duplicate indices, invalid choices and empty quizzes', () => {
  assert.throws(() => gradeAnswers(questions, [{ questionIndex: 0, selectedOption: 1 }, { questionIndex: 0, selectedOption: 1 }]))
  assert.throws(() => gradeAnswers(questions, [{ questionIndex: 2, selectedOption: 0 }]))
  assert.throws(() => gradeAnswers(questions, [{ questionIndex: 0, selectedOption: 8 }]))
  assert.throws(() => gradeAnswers([], []))
  assert.throws(() => gradeAnswers(questions, null))
})
test('streak deduplicates study days and handles midnight in India', () => {
  assert.equal(studyStreak(['2026-12-16T19:00:00Z', '2026-12-17T05:00:00Z', '2026-12-17T19:00:00Z'], new Date('2026-12-18T05:00:00Z')), 2)
  assert.equal(studyStreak(['2026-12-15T10:00:00Z'], new Date('2026-12-18T05:00:00Z')), 0)
})
test('candidate names are literal regex matches', () => {
  const re = new RegExp('^' + escapeRegex('A.* (KC)') + '$', 'i')
  assert.equal(re.test('A.* (KC)'), true)
  assert.equal(re.test('Any (KC)'), false)
})
