const express = require('express')
const app = express()

const PORT = process.env.PORT || 3001

app.get('/', (req, res) => {
  res.send('<h1>Todo App</h1>')
})

app.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`)
})
