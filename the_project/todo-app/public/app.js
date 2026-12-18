const form = document.querySelector('#todo-form')
const input = document.querySelector('#todo-input')
const list = document.querySelector('#todo-list')

function addTodoToPage(todo) {
  const item = document.createElement('li')
  item.textContent = todo.content
  list.appendChild(item)
}

async function loadTodos() {
  const response = await fetch('/todos')

  if (!response.ok) {
    throw new Error('Could not load todos')
  }

  const todos = await response.json()
  todos.forEach(addTodoToPage)
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const content = input.value.trim()
  if (!content || content.length > 140) return

  const response = await fetch('/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  })

  if (!response.ok) {
    alert('Could not add todo')
    return
  }

  const todo = await response.json()
  addTodoToPage(todo)
  input.value = ''
})

loadTodos().catch((error) => {
  console.error(error)
  alert('Could not load todos')
})
