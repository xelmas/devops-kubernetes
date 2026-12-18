fetch('/api/notes')
  .then((response) => response.json())
  .then((notes) => {
    const list = document.querySelector('#todo-list')

    list.innerHTML = notes.map((note) => `<li>${note.content}</li>`).join('')
  })
