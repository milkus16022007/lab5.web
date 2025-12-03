class Plane {
  constructor(power, mark, maxSpeed) {
    this.power = power
    this.mark = mark
    this.maxSpeed = maxSpeed
  }

  renderPlanes(items, container) {
    container.innerHTML = ''

    if (items.length === 0) {
      container.innerHTML = `<p class="text-center text-muted my-3">Список порожній</p>`
      return
    }

    items.forEach((plane) => {
      container.insertAdjacentHTML('beforeend', `
        <div class="plane-item border rounded p-2 mb-2">
          <p>Марка: ${plane.mark}</p>
          <p>Потужність: ${plane.power}</p>
          <p>Максимальна швидкість: ${plane.maxSpeed}</p>
          <button class="edit-button">Edit</button>
          <button class="delete-button">Delete</button>
        </div>
      `)
    })

    document.querySelectorAll('.edit-button').forEach((btn, idx) => {
      editPlaneButtonEvent(btn, idx)
    })

    document.querySelectorAll('.delete-button').forEach((btn, idx) => {
      deletePlaneButtonEvent(btn, idx)
    })
  }
}


const buttonList = document.getElementById('plane-list-button')
const buttonCreate = document.getElementById('plane-create-button')
const container = document.querySelector('.container')

let planes = []
let currentPlane = new Plane('', '', '')


const submitPlaneButton = (submitButton) => {
  submitButton.addEventListener('click', async () => {
    const power = document.getElementById('power_input').value
    const mark = document.getElementById('mark_input').value
    const maxSpeed = document.getElementById('speed_input').value

    if (!power || !mark || !maxSpeed) {
      alert('Поля не можуть бути порожні')
      return
    }

    if (power < 0 || maxSpeed < 0) {
      alert('Значення не можуть бути від’ємними')
      return
    }

    const newPlane = { power, mark, maxSpeed }

    try {
      const response = await fetch('http://localhost:5000/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPlane)
      })
      const result = await response.json()
      console.log('Server response:', result)
      alert('Літак додано на сервер')
    } catch (error) {
      console.error('Помилка при відправці:', error)
      alert('Не вдалося додати літак на сервер')
    }
  })
}

const editPlaneButtonEvent = (editButton, index) => {
  editButton.addEventListener('click', () => {
    const plane = planes[index]
    container.innerHTML = `
      <div class="row">
        <div class="col-md-4 mt-2">
          <form id="edit_form" class="bg-light p-3 rounded">
            <h3 class="mb-3">Edit</h3>
            <div class="mb-3">
              <label class="form-label">Марка</label>
              <input type="text" value="${plane.mark}" class="form-control" id="mark_input" />
            </div>
            <div class="mb-3">
              <label class="form-label">Потужність</label>
              <input type="number" value="${plane.power}" class="form-control" id="power_input" />
            </div>
            <div class="mb-3">
              <label class="form-label">Максимальна швидкість</label>
              <input type="number" value="${plane.maxSpeed}" class="form-control" id="speed_input" />
            </div>
            <button id="submit_edit-button" type="button" class="btn btn-primary">Edit</button>
          </form>
        </div>
      </div>
    `
    const submitEditButton = document.getElementById('submit_edit-button')
    submitEditButton.addEventListener('click', async () => {
      const power = document.getElementById('power_input').value
      const mark = document.getElementById('mark_input').value
      const maxSpeed = document.getElementById('speed_input').value

      const updatedPlane = { power, mark, maxSpeed }

      try {
        const response = await fetch(`http://localhost:5000/${index}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedPlane)
        })
        const result = await response.json()
        console.log('Server response:', result)
        alert('Літак оновлено на сервері')
        planes[index] = updatedPlane
      } catch (error) {
        console.error('Помилка при відправці:', error)
      }
    })
  })
}

const deletePlaneButtonEvent = (deleteButton, index) => {
  deleteButton.addEventListener('click', async () => {
    if (!confirm('Ви впевнені, що хочете видалити цей літак?')) return

    try {
      const response = await fetch(`http://localhost:5000/${index}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      })
      const result = await response.json()
      console.log('Server response:', result)
      alert('Літак видалено')

      const containerEl = document.getElementById('items_container')
      const serverResponse = await fetch('http://localhost:5000/')
      planes = await serverResponse.json()
      currentPlane.renderPlanes(planes, containerEl)
    } catch (error) {
      console.error('Помилка при видаленні літака:', error)
      alert('Не вдалося видалити літак')
    }
  })
}

buttonList.addEventListener('click', async () => {
  container.innerHTML = `<ul id="items_container" class="col-md-6 mt-5 mt-md-2 mx-auto list-group"></ul>`
  const itemContainer = document.getElementById('items_container')

  try {
    const response = await fetch('http://localhost:5000/')
    const serverPlanes = await response.json()
    planes = serverPlanes
    currentPlane.renderPlanes(planes, itemContainer)
  } catch (error) {
    console.error('Помилка при завантаженні:', error)
    itemContainer.innerHTML = `<p class="text-center text-danger my-3">Не вдалося завантажити літаки з сервера</p>`
  }

  buttonList.classList.add('active')
  buttonCreate.classList.remove('active')
})

window.addEventListener('load', async () => {
  try {
    const response = await fetch('http://localhost:5000/')
    const serverPlanes = await response.json()
    planes = serverPlanes
    const itemContainer = document.getElementById('items_container')
    if (itemContainer) {
      currentPlane.renderPlanes(planes, itemContainer)
    }
  } catch (error) {
    console.error('Помилка при завантаженні літаків з сервера:', error)
  }
})

buttonCreate.addEventListener('click', () => {
  container.innerHTML = `
    <div class="row mb-3">
      <h1 class="text-center">Створити Літак</h1>
    </div>
    <div class="row">
      <div class="col-md-4 mt-2">
        <form id="add_form" class="bg-light p-3 rounded">
          <h3 class="mb-3">Create</h3>
          <div class="mb-3">
            <label class="form-label">Марка</label>
            <input type="text" class="form-control" id="mark_input" />
          </div>
          <div class="mb-3">
            <label class="form-label">Потужність</label>
            <input type="number" class="form-control" id="power_input" />
          </div>
          <div class="mb-3">
            <label class="form-label">Максимальна швидкість</label>
            <input type="number" class="form-control" id="speed_input" />
          </div>
          <button id="submit_button" type="button" class="btn btn-primary w-100">Save</button>
        </form>
      </div>
    </div>
  `
  const submitButtonElement = document.getElementById('submit_button')
  submitPlaneButton(submitButtonElement)
  buttonCreate.classList.add('active')
  buttonList.classList.remove('active')
})