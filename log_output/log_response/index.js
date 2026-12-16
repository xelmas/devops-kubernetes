const express = require('express')
const fs = require('fs')

const app = express()
const PORT = process.env.PORT || 3000
const logFile = '/usr/src/app/files/log.txt'
const countFile = '/usr/src/app/files/pingpong.txt'

app.get('/', (req, res) => {
  fs.readFile(logFile, 'utf-8', (err, content) => {
    if (err && err.code !== 'ENOENT') {
      console.error(err)
      return res.status(500).send('Reading log file failed')
    }

    const logContent = err ? '' : content

    fs.readFile(countFile, 'utf-8', (countErr, countContent) => {
      if (countErr && countErr.code !== 'ENOENT') {
        console.error(countErr)
        return res.status(500).send('Reading count file failed')
      }

      const count = countErr ? '0' : countContent.trim() || '0'
      const output = [logContent.trimEnd(), `Ping / Pongs: ${count}`]
        .filter(Boolean)
        .join('\n')

      res.type('text/plain').send(output)
    })
  })
})

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
