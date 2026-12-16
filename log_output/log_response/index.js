const express = require('express')
const fs = require('fs')

const app = express()
const PORT = process.env.PORT || 3000
const logFile = '/usr/src/app/files/log.txt'

app.get('/', (req, res) => {
  fs.readFile(logFile, 'utf-8', (err, content) => {
    if (err && err.code === 'ENOENT') {
      return res.type('text/plain').send('')
    }
    if (err) {
      console.error(err)
      return res.status(500).send('Reading log file failed')
    }
    res.type('text/plain').send(content)
  })
})

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
