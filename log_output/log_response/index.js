const express = require('express')
const fs = require('fs')

const app = express()
const PORT = process.env.PORT || 3000
const logFile = '/usr/src/app/files/log.txt'
const pingpongUrl = process.env.PINGPONG_URL

app.get('/', async (req, res) => {
  let logContent = ''

  try {
    logContent = await fs.promises.readFile(logFile, 'utf-8')
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(err)
      return res.status(500).send('Reading log file failed')
    }
  }

  try {
    const response = await fetch(pingpongUrl)

    if (!response.ok) {
      throw new Error(`Ping pong returned HTTP ${response.status}`)
    }

    const count = (await response.text()).trim()
    const output = [logContent.trimEnd(), `Ping / Pongs: ${count || '0'}`]
      .filter(Boolean)
      .join('\n')

    res.type('text/plain').send(output)
  } catch (err) {
    console.error(err)
    res.status(502).send('Could not get ping pong count')
  }
})

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
