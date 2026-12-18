const express = require('express')
const app = express()

const PORT = process.env.PORT || 3000

let counter = 0

app.get('/pingpong', (req, res) => {
  counter += 1
  res.send(`pong ${counter}`)
})

app.get('/pings', (req, res) => {
  res.type('text/plain').send(String(counter))
})

app.listen(PORT, () => {
  console.log(`Ping-pong listening on port ${PORT}`)
})
