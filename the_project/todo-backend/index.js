const express = require('express')
const cors = require('cors')

const port = process.env.PORT || 3002

const app = express()
app.use(express.json())
app.use(cors())

let todos = [
  { id: '1', content: 'Learn Kubernetes basics' },
  { id: '2', content: 'Deploy application to cluster' },
  { id: '3', content: 'Configure persistent volumes' },
]

app.get('/todos', (req, res) => {
  res.json(todos)
})

app.post('/todos', (req, res) => {
  const content = req.body.content?.trim()

  if (!content || content.length > 140) {
    return res.status(400).json({
      error: 'Todo content must be between 1 and 140 characters',
    })
  }

  const todo = {
    id: String(Date.now()),
    content,
  }

  todos.push(todo)
  res.status(201).json(todo)
})

app.listen(port, () => console.log(`todo-backend listening on ${port}`))
