const express = require('express')
const app = express()
const fs = require('fs/promises')
const path = require('path')

app.use(express.static(path.join(__dirname, 'public')))

let notes = [
  {
    id: '1',
    content: 'Learn Kubernetes basics',
  },
  {
    id: '2',
    content: 'Deploy application to cluster',
  },
  {
    id: '3',
    content: 'Configure persistent volumes',
  },
]

const PORT = process.env.PORT || 3001

const cacheDir = '/usr/src/app/files'
const imagePath = path.join(cacheDir, 'image')
const timePath = path.join(cacheDir, 'fetched-at')
const cacheDuration = 10 * 60 * 1000

app.get('/', (req, res) => {
  const todoNotes = notes.map((note) => `<li>${note.content}</li>`).join('')

  res.send(``)
})

const downloadAndCacheImage = async () => {
  const response = await fetch('https://picsum.photos/1200')
  if (!response.ok) throw new Error(`picsum returned ${response.status}`)

  image = Buffer.from(await response.arrayBuffer())
  await fs.writeFile(imagePath, image)
  await fs.writeFile(timePath, String(Date.now()))

  return image
}

app.get('/api/notes', (req, res) => {
  res.json(notes)
})

app.get('/image', async (req, res) => {
  try {
    await fs.mkdir(cacheDir, { recursive: true })

    let image
    let fetchedAt

    try {
      const results = await Promise.all([
        fs.readFile(imagePath),
        fs.readFile(timePath, 'utf-8'),
      ])
      image = results[0]
      fetchedAt = results[1]
    } catch (err) {
      if (err.code !== 'ENOENT') throw err
    }
    const hasCachedImage = image && fetchedAt
    const isExpired =
      !hasCachedImage || Date.now() - Number(fetchedAt) >= cacheDuration

    if (!hasCachedImage) {
      image = await downloadAndCacheImage()
    } else if (isExpired) {
      const oldImage = image
      await downloadAndCacheImage()
      image = oldImage
    }
    res.type('image/jpeg').send(image)
  } catch (err) {
    console.error(err)
    res.status(500).send('Could not load image')
  }
})

app.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`)
})
