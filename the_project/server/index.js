const express = require('express')
const app = express()
const fs = require('fs/promises')
const path = require('path')

const PORT = process.env.PORT || 3001

const cacheDir = '/usr/src/app/files'
const imagePath = path.join(cacheDir, 'image')
const timePath = path.join(cacheDir, 'fetched-at')
const cacheDuration = 10 * 60 * 1000

app.get('/', (req, res) => {
  res.send(`
    <div style="
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding-top: 2rem;
      text-align: center;
      font-family: sans-serif;
    ">
      <h1>Todo App</h1>
      <img 
        src="/image"
        alt="Random picture"
        style="width: 400px; max-width: 90vw; height: 250px; object-fit: cover;"
      >
      <p>DevOps with Kubernetes 2026</p>
      </div>
  `)
})

const downloadAndCacheImage = async () => {
  const response = await fetch('https://picsum.photos/1200')
  if (!response.ok) throw new Error(`picsum returned ${response.status}`)

  image = Buffer.from(await response.arrayBuffer())
  await fs.writeFile(imagePath, image)
  await fs.writeFile(timePath, String(Date.now()))

  return image
}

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
