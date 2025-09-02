// DOM Elements
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const taskInput = document.querySelector('.task-input');
const addBtn = document.querySelector('.add-btn');
const clearBtn = document.querySelector('.clear-btn');
const todoList = document.querySelector('.todo-list');
const emptyState = document.getElementById('emptyState');
const statsNumbers = document.querySelectorAll('.stats-number');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const motivationalQuote = document.getElementById('motivationalQuote');
const achievementPopup = document.getElementById('achievementPopup');
const listSelector = document.getElementById('listSelector');
const newListBtn = document.getElementById('newListBtn');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const newListName = document.getElementById('newListName');
const cancelBtn = document.getElementById('cancelBtn');
const createBtn = document.getElementById('createBtn');

// Current active list
let currentList = 'default';

// Motivational quotes
const quotes = [
    "Stay organized and productive ✨",
    "Every task completed is progress made 🚀",
    "You're doing amazing! Keep going 💪",
    "Small steps lead to big achievements 🎯",
    "Focus on progress, not perfection 🌟",
    "Today's tasks, tomorrow's success 🏆",
    "Organize your day, organize your life 📋"
];

// Task Operations Module
const TaskOperations = {
    add() {
        const taskText = taskInput.value.trim();
        if (!taskText) {
            UI.showInputError();
            return;
        }
        
        const todoItem = this.create(taskText);
        todoList.appendChild(todoItem);
        taskInput.value = '';
        UI.showAddSuccess();
        Storage.save();
        UI.updateStats();
    },

    create(text) {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.innerHTML = `
            <div class="todo-checkbox" role="button" aria-label="Mark task as complete" tabindex="0"></div>
            <span class="todo-text">${text}</span>
            <div class="todo-actions">
                <button class="action-btn edit-btn" aria-label="Edit task: ${text}">✏️ Edit</button>
                <button class="action-btn delete-btn" aria-label="Delete task: ${text}">🗑️ Delete</button>
            </div>
        `;
        UI.animateEntrance(li);
        return li;
    },

    toggle(todoItem) {
        const wasCompleted = todoItem.classList.contains('completed');
        todoItem.classList.toggle('completed');
        
        if (!wasCompleted) {
            Achievements.checkMilestones();
        }
        
        Storage.save();
        UI.updateStats();
    },

    delete(todoItem) {
        todoItem.classList.add('removing');
        setTimeout(() => {
            todoItem.remove();
            Storage.save();
            UI.updateStats();
        }, 300);
    },

    edit(todoItem) {
        const todoText = todoItem.querySelector('.todo-text');
        const currentText = todoText.textContent;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'edit-input';
        input.style.cssText = 'flex: 1; padding: 5px; border: 1px solid #ddd; border-radius: 5px; font-size: 1rem;';
        
        todoText.replaceWith(input);
        input.focus();
        input.select();
        
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                const newSpan = document.createElement('span');
                newSpan.className = 'todo-text';
                newSpan.textContent = newText;
                input.replaceWith(newSpan);
                Storage.save();
            } else {
                this.delete(todoItem);
            }
        };
        
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveEdit();
            if (e.key === 'Escape') {
                const newSpan = document.createElement('span');
                newSpan.className = 'todo-text';
                newSpan.textContent = currentText;
                input.replaceWith(newSpan);
            }
        });
    },

    clearCompleted() {
        const completedTodos = document.querySelectorAll('.todo-item.completed');
        completedTodos.forEach((todo, index) => {
            setTimeout(() => {
                todo.classList.add('removing');
                setTimeout(() => {
                    todo.remove();
                    if (index === completedTodos.length - 1) {
                        Storage.save();
                        UI.updateStats();
                    }
                }, 300);
            }, index * 100);
        });
    }
};

// UI Operations Module
const UI = {
    showInputError() {
        taskInput.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => taskInput.style.animation = '', 500);
    },

    showAddSuccess() {
        addBtn.style.transform = 'scale(0.95)';
        setTimeout(() => addBtn.style.transform = '', 150);
    },

    animateEntrance(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        setTimeout(() => {
            element.style.transition = 'all 0.3s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 10);
    },

    updateStats() {
        const allTodos = document.querySelectorAll('.todo-item');
        const completedTodos = document.querySelectorAll('.todo-item.completed');
        const remainingTodos = allTodos.length - completedTodos.length;
        
        statsNumbers[0].textContent = allTodos.length;
        statsNumbers[1].textContent = completedTodos.length;
        statsNumbers[2].textContent = remainingTodos;
        
        // Show/hide empty state
        if (allTodos.length === 0) {
            emptyState.classList.add('show');
        } else {
            emptyState.classList.remove('show');
        }
        
        // Update progress bar
        const progressPercentage = allTodos.length > 0 ? (completedTodos.length / allTodos.length) * 100 : 0;
        progressFill.style.width = progressPercentage + '%';
        progressText.textContent = Math.round(progressPercentage) + '% Complete';
        
        // Update motivational quote based on progress
        this.updateMotivationalQuote(progressPercentage, completedTodos.length);
        
        // Enable/disable clear button
        clearBtn.disabled = completedTodos.length === 0;
    },

    updateMotivationalQuote(progress, completed) {
        let quoteIndex;
        if (progress === 100) {
            quoteIndex = 5;
        } else if (progress >= 75) {
            quoteIndex = 2;
        } else if (progress >= 50) {
            quoteIndex = 3;
        } else if (completed > 0) {
            quoteIndex = 1;
        } else {
            quoteIndex = 0;
        }
        
        if (motivationalQuote.textContent !== quotes[quoteIndex]) {
            motivationalQuote.style.opacity = '0';
            setTimeout(() => {
                motivationalQuote.textContent = quotes[quoteIndex];
                motivationalQuote.style.opacity = '1';
            }, 250);
        }
    }
};

// Achievements Module
const Achievements = {
    checkMilestones() {
        showAchievement('You completed a task!', '✅');
        
        const completedCount = document.querySelectorAll('.todo-item.completed').length;
        if (completedCount === 1) {
            setTimeout(() => showAchievement('First task done! 🎯'), 1000);
        } else if (completedCount === 5) {
            setTimeout(() => showAchievement('5 tasks completed! 🔥'), 1000);
            addCelebrationEffect();
        } else if (completedCount === 10) {
            setTimeout(() => showAchievement('10 tasks done! You\'re on fire! 🚀'), 1000);
            addCelebrationEffect();
        }
        
        const allTasks = document.querySelectorAll('.todo-item').length;
        if (completedCount === allTasks && allTasks > 0) {
            setTimeout(() => {
                showAchievement('All tasks completed! 🏆', '🎉');
                addCelebrationEffect();
            }, 1500);
        }
    }
};

// Storage Module
const Storage = {
    save() {
        const todos = [];
        document.querySelectorAll('.todo-item').forEach(item => {
            todos.push({
                text: item.querySelector('.todo-text').textContent,
                completed: item.classList.contains('completed')
            });
        });
        
        const savedLists = JSON.parse(localStorage.getItem('taskflow_lists') || '{}');
        if (savedLists[currentList]) {
            savedLists[currentList].todos = todos;
            localStorage.setItem('taskflow_lists', JSON.stringify(savedLists));
        }
    },

    load() {
        const savedLists = JSON.parse(localStorage.getItem('taskflow_lists') || '{}');
        const currentListData = savedLists[currentList];
        
        todoList.innerHTML = '';
        
        if (currentListData && currentListData.todos) {
            currentListData.todos.forEach(todo => {
                const todoItem = TaskOperations.create(todo.text);
                if (todo.completed) {
                    todoItem.classList.add('completed');
                }
                todoList.appendChild(todoItem);
            });
        }
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadLists();
    Storage.load();
    addEventListeners();
    addSwipeListeners();
    UI.updateStats();
});

// Event Listeners
function addEventListeners() {
    hamburger.addEventListener('click', toggleMobileMenu);
    addBtn.addEventListener('click', () => TaskOperations.add());
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') TaskOperations.add();
    });
    todoList.addEventListener('click', handleTodoClick);
    clearBtn.addEventListener('click', () => TaskOperations.clearCompleted());
    listSelector.addEventListener('change', switchList);
    newListBtn.addEventListener('click', showNewListModal);
    modalClose.addEventListener('click', hideNewListModal);
    cancelBtn.addEventListener('click', hideNewListModal);
    createBtn.addEventListener('click', createNewList);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) hideNewListModal();
    });
    newListName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') createNewList();
    });
    newListName.addEventListener('input', validateListName);
}

function handleTodoClick(e) {
    const todoItem = e.target.closest('.todo-item');
    if (!todoItem) return;
    
    if (e.target.classList.contains('todo-checkbox')) {
        TaskOperations.toggle(todoItem);
    } else if (e.target.classList.contains('delete-btn')) {
        TaskOperations.delete(todoItem);
    } else if (e.target.classList.contains('edit-btn')) {
        TaskOperations.edit(todoItem);
    }
}

// Swipe functionality for mobile
function addSwipeListeners() {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let currentItem = null;
    
    todoList.addEventListener('touchstart', function(e) {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;
        
        startX = e.touches[0].clientX;
        currentItem = todoItem;
        isDragging = true;
        todoItem.classList.add('swiping');
    }, { passive: true });
    
    todoList.addEventListener('touchmove', function(e) {
        if (!isDragging || !currentItem) return;
        
        currentX = e.touches[0].clientX;
        const deltaX = currentX - startX;
        
        const maxSwipe = 100;
        const clampedDelta = Math.max(-maxSwipe, Math.min(maxSwipe, deltaX));
        
        currentItem.style.setProperty('--swipe-x', clampedDelta + 'px');
        
        if (clampedDelta > 30) {
            currentItem.classList.add('swipe-complete');
            currentItem.classList.remove('swipe-delete');
        } else if (clampedDelta < -30) {
            currentItem.classList.add('swipe-delete');
            currentItem.classList.remove('swipe-complete');
        } else {
            currentItem.classList.remove('swipe-complete', 'swipe-delete');
        }
    }, { passive: true });
    
    todoList.addEventListener('touchend', function(e) {
        if (!isDragging || !currentItem) return;
        
        const deltaX = currentX - startX;
        
        if (deltaX > 50) {
            TaskOperations.toggle(currentItem);
        } else if (deltaX < -50) {
            TaskOperations.delete(currentItem);
        }
        
        currentItem.classList.remove('swiping', 'swipe-complete', 'swipe-delete');
        currentItem.style.removeProperty('--swipe-x');
        
        isDragging = false;
        currentItem = null;
        startX = 0;
        currentX = 0;
    }, { passive: true });
}

function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
}

// List Management Functions
function loadLists() {
    const savedLists = localStorage.getItem('taskflow_lists');
    if (savedLists) {
        const lists = JSON.parse(savedLists);
        listSelector.innerHTML = '';
        Object.keys(lists).forEach(listId => {
            const option = document.createElement('option');
            option.value = listId;
            option.textContent = lists[listId].name;
            listSelector.appendChild(option);
        });
    } else {
        const defaultLists = {
            'default': { name: 'My Tasks', todos: [] }
        };
        localStorage.setItem('taskflow_lists', JSON.stringify(defaultLists));
        listSelector.innerHTML = '<option value="default">My Tasks</option>';
    }
}

function switchList() {
    currentList = listSelector.value;
    Storage.load();
    UI.updateStats();
}

function showNewListModal() {
    modalOverlay.classList.add('show');
    newListName.focus();
}

function hideNewListModal() {
    modalOverlay.classList.remove('show');
    newListName.value = '';
    createBtn.disabled = false;
}

function validateListName() {
    const name = newListName.value.trim();
    createBtn.disabled = name.length === 0;
}

function createNewList() {
    const name = newListName.value.trim();
    if (!name) return;
    
    const savedLists = JSON.parse(localStorage.getItem('taskflow_lists') || '{}');
    const listId = 'list_' + Date.now();
    
    savedLists[listId] = {
        name: name,
        todos: []
    };
    
    localStorage.setItem('taskflow_lists', JSON.stringify(savedLists));
    
    const option = document.createElement('option');
    option.value = listId;
    option.textContent = name;
    listSelector.appendChild(option);
    
    listSelector.value = listId;
    currentList = listId;
    Storage.load();
    UI.updateStats();
    
    hideNewListModal();
    showAchievement(`Created new list: ${name}`, '📋');
}

function showAchievement(message, icon = '🎉') {
    const achievementIcon = achievementPopup.querySelector('.achievement-icon');
    const achievementTitle = achievementPopup.querySelector('.achievement-text h3');
    const achievementDesc = achievementPopup.querySelector('.achievement-text p');
    
    achievementIcon.textContent = icon;
    achievementTitle.textContent = 'Great Job!';
    achievementDesc.textContent = message;
    
    achievementPopup.classList.add('show');
    
    setTimeout(() => {
        achievementPopup.classList.remove('show');
    }, 3000);
}

function addCelebrationEffect() {
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'celebration-particle';
            particle.style.cssText = `
                position: fixed;
                width: 8px;
                height: 8px;
                background: ${['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][Math.floor(Math.random() * 5)]};
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                left: ${Math.random() * window.innerWidth}px;
                top: -10px;
                animation: fall 3s linear forwards;
            `;
            document.body.appendChild(particle);
            
            setTimeout(() => particle.remove(), 3000);
        }, i * 100);
    }
}