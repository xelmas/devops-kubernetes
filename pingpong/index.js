const express = require('express')
const app = express()
const fs = require('fs')
const path = require('path')

const PORT = process.env.PORT || 3000
const countFile = '/usr/src/app/files/pingpong.txt'

fs.mkdirSync(path.dirname(countFile), { recursive: true })

app.get('/pingpong', (req, res) => {
  let counter = 0

  try {
    const savedCount = fs.readFileSync(countFile, 'utf-8')
    counter = Number.parseInt(savedCount, 10) || 0
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(err)
      return res.status(500).send('Could not read count file')
    }
  }
  counter += 1
  try {
    fs.writeFileSync(countFile, String(counter))
  } catch (err) {
    console.error(err)
    return res.status(500).send('Could not save file')
  }

  res.send(`pong ${counter}`)
})

app.listen(PORT, () => {
  console.log(`Ping-pong listening on port ${PORT}`)
})
