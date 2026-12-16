const crypto = require('crypto')
const path = require('path')
const fs = require('fs')

const randomString = crypto.randomBytes(6).toString('hex')
const logFile = '/usr/src/app/files/log.txt'

const generateLog = () => {
  const timestamp = new Date().toISOString()
  return `${timestamp}: ${randomString}`
}

const writeLog = () => {
  const log = generateLog()
  const line = `${log}\n`

  fs.appendFileSync(logFile, line)
  console.log(log)
}

fs.mkdirSync(path.dirname(logFile), { recursive: true })
writeLog()
setInterval(writeLog, 5000)
