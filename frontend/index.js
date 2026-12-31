'use strict';

const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');

// In memory only: a page refresh empties the list.
const tasks = [];

function createTaskItem(name, index) {
  const item = document.createElement('li');
  item.dataset.testid = 'task-item';

  const label = document.createElement('span');
  label.dataset.testid = 'task-name';
  label.textContent = name;

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.dataset.testid = 'delete-task-button';
  deleteButton.textContent = 'Delete';
  deleteButton.setAttribute('aria-label', `Delete ${name}`);
  // Delete by position, so that duplicate names work.
  deleteButton.addEventListener('click', () => {
    tasks.splice(index, 1);
    render();
  });

  item.append(label, ' ', deleteButton);
  return item;
}

function render() {
  list.replaceChildren(...tasks.map(createTaskItem));
}

// The button and the Enter key both submit the form.
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = input.value.trim();
  if (name === '') {
    return;
  }

  tasks.push(name);
  render();
  input.value = '';
});
