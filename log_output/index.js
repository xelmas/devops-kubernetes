const crypto = require('crypto')
const express = require('express')

const app = express()
const PORT = process.env.PORT || 3000
const randomString = crypto.randomBytes(6).toString('hex')
let timestamp

const logRandomString = () => {
  timestamp = new Date().toISOString()

  console.log(`${timestamp}: ${randomString}`)
}

app.get('/', (req, res) => {
  res.json({ timestamp, randomString })
})

logRandomString()
setInterval(logRandomString, 5000)

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
