// Application State Management
class TaskManagerApp {
    constructor() {
        this.currentUser = null;
        this.users = [];
        this.tasks = [];
        this.currentView = 'dashboard';
        this.editingTask = null;
        this.deletingTaskId = null;
        
        this.init();
    }

    init() {
        this.loadInitialData();
        this.bindEvents();
        this.showLoadingScreen();
        
        // Simulate loading time
        setTimeout(() => {
            this.hideLoadingScreen();
            this.checkAuthState();
        }, 1500);
    }

    loadInitialData() {
        // Load demo data
        const demoData = {
            users: [
                {
                    id: "1",
                    username: "admin",
                    email: "admin@demo.com",
                    role: "admin",
                    createdAt: "2024-01-01T00:00:00Z"
                },
                {
                    id: "2", 
                    username: "user",
                    email: "user@demo.com",
                    role: "user",
                    createdAt: "2024-01-01T00:00:00Z"
                }
            ],
            tasks: [
                {
                    id: "1",
                    title: "Complete project proposal",
                    description: "Write and submit the Q4 project proposal for the new task management system",
                    status: "pending",
                    userId: "2",
                    dueDate: "2024-12-31",
                    createdAt: "2024-12-01T10:00:00Z",
                    updatedAt: "2024-12-01T10:00:00Z"
                },
                {
                    id: "2",
                    title: "Review team performance",
                    description: "Conduct quarterly performance reviews for all team members",
                    status: "in-progress", 
                    userId: "1",
                    dueDate: "2024-12-25",
                    createdAt: "2024-12-01T11:00:00Z",
                    updatedAt: "2024-12-01T11:00:00Z"
                },
                {
                    id: "3",
                    title: "Update documentation",
                    description: "Update API documentation and user guides",
                    status: "completed",
                    userId: "2", 
                    dueDate: "2024-12-15",
                    createdAt: "2024-12-01T12:00:00Z",
                    updatedAt: "2024-12-15T09:00:00Z"
                },
                {
                    id: "4",
                    title: "Setup CI/CD pipeline",
                    description: "Configure GitHub Actions for automated testing and deployment",
                    status: "pending",
                    userId: "1",
                    dueDate: "2024-12-30",
                    createdAt: "2024-12-01T13:00:00Z", 
                    updatedAt: "2024-12-01T13:00:00Z"
                }
            ]
        };

        // Load from localStorage or use demo data
        this.users = this.loadFromStorage('users') || demoData.users;
        this.tasks = this.loadFromStorage('tasks') || demoData.tasks;
        
        // Save demo data if not exists
        if (!this.loadFromStorage('users')) {
            this.saveToStorage('users', this.users);
        }
        if (!this.loadFromStorage('tasks')) {
            this.saveToStorage('tasks', this.tasks);
        }
    }

    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(`taskmanager_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading from storage:', error);
            return null;
        }
    }

    saveToStorage(key, data) {
        try {
            localStorage.setItem(`taskmanager_${key}`, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to storage:', error);
        }
    }

    bindEvents() {
        // Authentication events
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('show-register').addEventListener('click', (e) => this.showRegisterForm(e));
        document.getElementById('show-login').addEventListener('click', (e) => this.showLoginForm(e));
        document.getElementById('logout-btn').addEventListener('click', () => this.handleLogout());

        // Navigation events
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Task events
        document.getElementById('task-form').addEventListener('submit', (e) => this.handleCreateTask(e));
        document.getElementById('cancel-task').addEventListener('click', () => this.navigateToView('dashboard'));
        document.getElementById('edit-task-form').addEventListener('submit', (e) => this.handleUpdateTask(e));
        document.getElementById('status-filter').addEventListener('change', (e) => this.handleTaskFilter(e));

        // Modal events
        document.querySelectorAll('.modal-close, .modal-cancel').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });
        document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
            backdrop.addEventListener('click', () => this.closeModal());
        });
        document.getElementById('confirm-delete').addEventListener('click', () => this.confirmDeleteTask());

        // Profile button
        document.getElementById('profile-btn').addEventListener('click', () => this.showProfile());
    }

    showLoadingScreen() {
        document.getElementById('loading-screen').classList.remove('hidden');
    }

    hideLoadingScreen() {
        document.getElementById('loading-screen').classList.add('hidden');
    }

    checkAuthState() {
        const savedUser = this.loadFromStorage('currentUser');
        if (savedUser) {
            this.currentUser = savedUser;
            this.showApp();
        } else {
            this.showAuth();
        }
    }

    showAuth() {
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    }

    showApp() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        this.updateUserWelcome();
        this.updateUIForUserRole();
        this.navigateToView('dashboard');
        this.updateDashboardStats();
    }

    showRegisterForm(e) {
        e.preventDefault();
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
    }

    showLoginForm(e) {
        e.preventDefault();
        document.getElementById('register-form').classList.add('hidden');
        document.getElementById('login-form').classList.remove('hidden');
    }

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        // Mock authentication
        const user = this.users.find(u => u.email === email);
        if (user && password === 'password123') {
            this.currentUser = user;
            this.saveToStorage('currentUser', user);
            this.showNotification('Login successful!', 'success');
            this.showApp();
        } else {
            this.showNotification('Invalid email or password', 'error');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-password-confirm').value;

        if (!username || !email || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        if (this.users.find(u => u.email === email)) {
            this.showNotification('Email already exists', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            username,
            email,
            role: 'user',
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        this.saveToStorage('users', this.users);
        this.currentUser = newUser;
        this.saveToStorage('currentUser', newUser);
        
        this.showNotification('Registration successful!', 'success');
        this.showApp();
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('taskmanager_currentUser');
        this.showNotification('Logged out successfully', 'info');
        this.showAuth();
        this.resetForms();
    }

    resetForms() {
        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();
        document.getElementById('task-form').reset();
        document.getElementById('edit-task-form').reset();
    }

    updateUserWelcome() {
        const welcomeElement = document.getElementById('user-welcome');
        welcomeElement.textContent = `Welcome, ${this.currentUser.username}!`;
    }

    updateUIForUserRole() {
        const body = document.body;
        if (this.currentUser.role === 'admin') {
            body.classList.add('user-admin');
        } else {
            body.classList.remove('user-admin');
        }
    }

    handleNavigation(e) {
        e.preventDefault();
        const view = e.target.closest('.nav-link').dataset.view;
        this.navigateToView(view);
    }

    navigateToView(viewName) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.view === viewName) {
                link.classList.add('active');
            }
        });

        // Update views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(`${viewName}-view`).classList.add('active');

        this.currentView = viewName;

        // Load view-specific data
        switch (viewName) {
            case 'dashboard':
                this.updateDashboardStats();
                this.renderRecentTasks();
                break;
            case 'tasks':
                this.renderTasksList();
                break;
            case 'create-task':
                this.resetTaskForm();
                break;
            case 'users':
                if (this.currentUser.role === 'admin') {
                    this.renderUsersList();
                }
                break;
        }
    }

    updateDashboardStats() {
        const userTasks = this.tasks.filter(task => task.userId === this.currentUser.id);
        const stats = {
            total: userTasks.length,
            pending: userTasks.filter(task => task.status === 'pending').length,
            progress: userTasks.filter(task => task.status === 'in-progress').length,
            completed: userTasks.filter(task => task.status === 'completed').length
        };

        document.getElementById('total-tasks').textContent = stats.total;
        document.getElementById('pending-tasks').textContent = stats.pending;
        document.getElementById('progress-tasks').textContent = stats.progress;
        document.getElementById('completed-tasks').textContent = stats.completed;
    }

    renderRecentTasks() {
        const userTasks = this.tasks
            .filter(task => task.userId === this.currentUser.id)
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
            .slice(0, 5);

        const container = document.getElementById('recent-tasks-list');
        container.innerHTML = userTasks.map(task => this.renderTaskItem(task)).join('');
        this.bindTaskEvents();
    }

    renderTasksList() {
        const filter = document.getElementById('status-filter').value;
        let userTasks = this.tasks.filter(task => task.userId === this.currentUser.id);
        
        if (filter !== 'all') {
            userTasks = userTasks.filter(task => task.status === filter);
        }

        userTasks.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        const container = document.getElementById('tasks-list');
        if (userTasks.length === 0) {
            container.innerHTML = '<div class="card"><div class="card__body"><p>No tasks found.</p></div></div>';
        } else {
            container.innerHTML = userTasks.map(task => this.renderTaskItem(task)).join('');
        }
        this.bindTaskEvents();
    }

    renderTaskItem(task) {
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
        const statusClass = task.status.replace('-', '');
        
        return `
            <div class="task-item" data-task-id="${task.id}">
                <div class="task-header">
                    <h3 class="task-title">${this.escapeHtml(task.title)}</h3>
                    <div class="task-actions">
                        <button class="btn btn--sm btn--outline edit-task-btn" data-task-id="${task.id}">Edit</button>
                        <button class="btn btn--sm btn--secondary delete-task-btn" data-task-id="${task.id}">Delete</button>
                    </div>
                </div>
                <div class="task-description">${this.escapeHtml(task.description)}</div>
                <div class="task-footer">
                    <div class="task-meta">
                        <span class="status status--${this.getStatusClass(task.status)}">${this.formatStatus(task.status)}</span>
                        <span class="task-due-date">Due: ${dueDate}</span>
                    </div>
                    <label class="task-checkbox">
                        <input type="checkbox" ${task.status === 'completed' ? 'checked' : ''} 
                               data-task-id="${task.id}" class="complete-task-checkbox">
                        <span>Mark Complete</span>
                    </label>
                </div>
            </div>
        `;
    }

    getStatusClass(status) {
        switch (status) {
            case 'completed': return 'success';
            case 'in-progress': return 'warning';
            case 'pending': return 'info';
            default: return 'info';
        }
    }

    formatStatus(status) {
        return status.split('-').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    bindTaskEvents() {
        document.querySelectorAll('.edit-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.editTask(e.target.dataset.taskId));
        });

        document.querySelectorAll('.delete-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteTask(e.target.dataset.taskId));
        });

        document.querySelectorAll('.complete-task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.toggleTaskComplete(e.target.dataset.taskId, e.target.checked));
        });
    }

    handleCreateTask(e) {
        e.preventDefault();
        
        const title = document.getElementById('task-title').value.trim();
        const description = document.getElementById('task-description').value.trim();
        const dueDate = document.getElementById('task-due-date').value;
        const status = document.getElementById('task-status').value;

        if (!title) {
            this.showNotification('Task title is required', 'error');
            return;
        }

        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            status,
            userId: this.currentUser.id,
            dueDate: dueDate || null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveToStorage('tasks', this.tasks);
        
        this.showNotification('Task created successfully!', 'success');
        this.resetTaskForm();
        this.navigateToView('tasks');
    }

    resetTaskForm() {
        document.getElementById('task-form').reset();
    }

    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        this.editingTask = task;
        
        document.getElementById('edit-task-id').value = task.id;
        document.getElementById('edit-task-title').value = task.title;
        document.getElementById('edit-task-description').value = task.description;
        document.getElementById('edit-task-due-date').value = task.dueDate || '';
        document.getElementById('edit-task-status').value = task.status;

        this.showModal('edit-task-modal');
    }

    handleUpdateTask(e) {
        e.preventDefault();
        
        const taskId = document.getElementById('edit-task-id').value;
        const title = document.getElementById('edit-task-title').value.trim();
        const description = document.getElementById('edit-task-description').value.trim();
        const dueDate = document.getElementById('edit-task-due-date').value;
        const status = document.getElementById('edit-task-status').value;

        if (!title) {
            this.showNotification('Task title is required', 'error');
            return;
        }

        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) return;

        this.tasks[taskIndex] = {
            ...this.tasks[taskIndex],
            title,
            description,
            status,
            dueDate: dueDate || null,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage('tasks', this.tasks);
        this.closeModal();
        this.showNotification('Task updated successfully!', 'success');
        
        // Refresh current view
        if (this.currentView === 'tasks') {
            this.renderTasksList();
        } else if (this.currentView === 'dashboard') {
            this.updateDashboardStats();
            this.renderRecentTasks();
        }
    }

    deleteTask(taskId) {
        this.deletingTaskId = taskId;
        this.showModal('delete-modal');
    }

    confirmDeleteTask() {
        if (!this.deletingTaskId) return;

        this.tasks = this.tasks.filter(t => t.id !== this.deletingTaskId);
        this.saveToStorage('tasks', this.tasks);
        
        this.closeModal();
        this.showNotification('Task deleted successfully!', 'success');
        this.deletingTaskId = null;
        
        // Refresh current view
        if (this.currentView === 'tasks') {
            this.renderTasksList();
        } else if (this.currentView === 'dashboard') {
            this.updateDashboardStats();
            this.renderRecentTasks();
        }
    }

    toggleTaskComplete(taskId, isCompleted) {
        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) return;

        this.tasks[taskIndex].status = isCompleted ? 'completed' : 'pending';
        this.tasks[taskIndex].updatedAt = new Date().toISOString();
        
        this.saveToStorage('tasks', this.tasks);
        this.showNotification(`Task marked as ${isCompleted ? 'completed' : 'pending'}!`, 'success');
        
        // Refresh current view
        if (this.currentView === 'tasks') {
            this.renderTasksList();
        } else if (this.currentView === 'dashboard') {
            this.updateDashboardStats();
            this.renderRecentTasks();
        }
    }

    handleTaskFilter(e) {
        this.renderTasksList();
    }

    renderUsersList() {
        const container = document.getElementById('users-list');
        container.innerHTML = this.users.map(user => `
            <div class="user-item">
                <div class="user-info">
                    <h4>${this.escapeHtml(user.username)}</h4>
                    <p>${this.escapeHtml(user.email)}</p>
                    <p>Joined: ${new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
                <span class="user-role ${user.role}">${user.role}</span>
            </div>
        `).join('');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
        this.editingTask = null;
        this.deletingTaskId = null;
    }

    showProfile() {
        this.showNotification(`Profile: ${this.currentUser.username} (${this.currentUser.role})`, 'info');
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 4000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.taskManagerApp = new TaskManagerApp();
});