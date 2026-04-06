import { useEffect, useMemo, useState } from 'react'
import { initAnalytics, trackEvent } from './firebase'
import './styles.css'

const questions = [
  {
    id: 1,
    text: 'Какой напиток содержит больше всего кофеина?',
    options: ['Чёрный чай', 'Эспрессо', 'Матча-латте'],
    correctAnswer: 'Эспрессо',
    hint: 'Обычно это самый концентрированный вариант.',
  },
  {
    id: 2,
    text: 'Какое действие лучше всего помогает проснуться утром?',
    options: ['Открыть окно', 'Лечь ещё на 15 минут', 'Листать соцсети'],
    correctAnswer: 'Открыть окно',
    hint: 'Свет и свежий воздух помогают циркадным ритмам.',
  },
  {
    id: 3,
    text: 'Какой перекус поддерживает энергию дольше?',
    options: ['Шоколадный батончик', 'Орехи и фрукт', 'Газировка'],
    correctAnswer: 'Орехи и фрукт',
    hint: 'Нужны клетчатка + жиры/белок.',
  },
]

function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [answers, setAnswers] = useState([])

  const currentQuestion = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const isFinished = currentQuestionIndex >= questions.length

  useEffect(() => {
    initAnalytics().then(() => {
      trackEvent('quiz_app_open', {
        quiz_name: 'energy_habits',
        question_count: questions.length,
      })
    })
  }, [])

  const progress = useMemo(
    () => `${Math.min(currentQuestionIndex + 1, questions.length)} / ${questions.length}`,
    [currentQuestionIndex],
  )

  const onHintToggle = () => {
    const next = !showHint
    setShowHint(next)
    trackEvent('quiz_hint_toggle', {
      question_id: currentQuestion.id,
      hint_state: next ? 'open' : 'closed',
    })
  }

  const onSubmitAnswer = () => {
    if (!selectedAnswer) {
      return
    }

    const isCorrect = selectedAnswer === currentQuestion.correctAnswer
    if (isCorrect) {
      setScore((prev) => prev + 1)
    }

    const nextAnswers = [...answers, { questionId: currentQuestion.id, selectedAnswer, isCorrect }]
    setAnswers(nextAnswers)

    trackEvent('quiz_answer_submit', {
      question_id: currentQuestion.id,
      answer: selectedAnswer,
      is_correct: isCorrect,
      question_index: currentQuestionIndex + 1,
    })

    if (isLastQuestion) {
      const finalScore = isCorrect ? score + 1 : score
      trackEvent('quiz_complete', {
        final_score: finalScore,
        total_questions: questions.length,
        completion_rate: 100,
      })
    }

    setSelectedAnswer('')
    setShowHint(false)
    setCurrentQuestionIndex((prev) => prev + 1)
  }

  const onRestart = () => {
    setCurrentQuestionIndex(0)
    setScore(0)
    setSelectedAnswer('')
    setShowHint(false)
    setAnswers([])

    trackEvent('quiz_restart_click', {
      quiz_name: 'energy_habits',
    })
  }

  const onShareResult = () => {
    const message = `Я набрал(а) ${score}/${questions.length} в мини-квизе про энергию!`
    navigator.clipboard
      .writeText(message)
      .then(() => {
        trackEvent('quiz_share_result', {
          final_score: score,
          total_questions: questions.length,
          method: 'clipboard',
        })
      })
      .catch(() => {
        trackEvent('quiz_share_result_failed', {
          final_score: score,
          total_questions: questions.length,
          method: 'clipboard',
        })
      })
  }

  if (isFinished) {
    return (
      <main className="container">
        <h1>Мини-квиз: Энергия на день</h1>
        <p className="subtitle">Готово! Ваш результат:</p>
        <div className="score">{score} / {questions.length}</div>

        <ul className="summary-list">
          {answers.map((answer) => (
            <li key={answer.questionId}>
              Вопрос {answer.questionId}: {answer.isCorrect ? '✅ Верно' : '❌ Неверно'}
            </li>
          ))}
        </ul>

        <div className="actions-row">
          <button onClick={onShareResult}>Скопировать результат</button>
          <button onClick={onRestart} className="secondary">
            Пройти заново
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="container">
      <h1>Мини-квиз: Энергия на день</h1>
      <p className="subtitle">Ответьте на 3 вопроса и проверьте привычки.</p>

      <div className="card">
        <p className="progress">Вопрос: {progress}</p>
        <h2>{currentQuestion.text}</h2>

        <div className="options">
          {currentQuestion.options.map((option) => (
            <label key={option} className={`option ${selectedAnswer === option ? 'active' : ''}`}>
              <input
                type="radio"
                value={option}
                checked={selectedAnswer === option}
                onChange={() => {
                  setSelectedAnswer(option)
                  trackEvent('quiz_option_select', {
                    question_id: currentQuestion.id,
                    answer: option,
                  })
                }}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>

        <div className="actions-row">
          <button onClick={onHintToggle} className="secondary">
            {showHint ? 'Скрыть подсказку' : 'Показать подсказку'}
          </button>
          <button onClick={onSubmitAnswer} disabled={!selectedAnswer}>
            {isLastQuestion ? 'Завершить' : 'Далее'}
          </button>
        </div>

        {showHint && <p className="hint">💡 {currentQuestion.hint}</p>}
      </div>
    </main>
  )
}

export default App
