// ========================================
// CONFIGURAÇÕES DO SISTEMA
// ========================================

const CONFIG = {
    // MODO DEMO: usa localStorage ao invés de Supabase
    // Mude para false quando tiver Supabase configurado
    DEMO_MODE: true,

    // SUPABASE CONFIGURATION (preencha quando tiver)
    SUPABASE_URL: '',
    SUPABASE_ANON_KEY: '',

    // USUÁRIOS DEMO
    DEMO_USERS: {
        admin: {
            email: 'admin@demo.com',
            password: 'admin123',
            role: 'admin'
        },
        mantenedor: {
            email: 'manut@demo.com',
            password: 'manut123',
            role: 'mantenedor'
        }
    }
};

// ========================================
// STORAGE HELPER
// ========================================
const Storage = {
    // Salvar dados
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Erro ao salvar:', error);
            return false;
        }
    },

    // Obter dados
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Erro ao obter:', error);
            return defaultValue;
        }
    },

    // Remover dados
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Erro ao remover:', error);
            return false;
        }
    },

    // Limpar tudo
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Erro ao limpar:', error);
            return false;
        }
    }
};

// ========================================
// NOTIFICATION HELPER
// ========================================
const Notification = {
    show(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;

        notification.textContent = message;
        notification.className = `notification show ${type}`;

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    },

    success(message) {
        this.show(message, 'success');
    },

    error(message) {
        this.show(message, 'error');
    },

    warning(message) {
        this.show(message, 'warning');
    },

    info(message) {
        this.show(message, 'info');
    }
};

// ========================================
// THEME HELPER
// ========================================
const Theme = {
    init() {
        const savedTheme = Storage.get('theme', 'light');
        this.apply(savedTheme);

        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggle());
        }
    },

    toggle() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.apply(newTheme);
        Storage.set('theme', newTheme);
    },

    apply(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
        }
    }
};

// ========================================
// DATABASE HELPER (DEMO MODE)
// ========================================
const DB = {
    // Inicializar dados demo
    init() {
        if (!Storage.get('activities')) {
            Storage.set('activities', []);
        }
        if (!Storage.get('executions')) {
            Storage.set('executions', []);
        }
    },

    // ATIVIDADES
    getActivities() {
        return Storage.get('activities', []);
    },

    getActivity(id) {
        const activities = this.getActivities();
        return activities.find(a => a.id === id);
    },

    saveActivity(activity) {
        const activities = this.getActivities();
        const index = activities.findIndex(a => a.id === activity.id);

        if (index >= 0) {
            activities[index] = activity;
        } else {
            activity.id = Date.now().toString();
            activity.createdAt = new Date().toISOString();
            activities.push(activity);
        }

        Storage.set('activities', activities);
        return activity;
    },

    deleteActivity(id) {
        const activities = this.getActivities();
        const filtered = activities.filter(a => a.id !== id);
        Storage.set('activities', filtered);
        return true;
    },

    // EXECUÇÕES
    getExecutions() {
        return Storage.get('executions', []);
    },

    getExecution(id) {
        const executions = this.getExecutions();
        return executions.find(e => e.id === id);
    },

    saveExecution(execution) {
        const executions = this.getExecutions();
        const index = executions.findIndex(e => e.id === execution.id);

        if (index >= 0) {
            executions[index] = execution;
        } else {
            execution.id = Date.now().toString();
            execution.createdAt = new Date().toISOString();
            executions.push(execution);
        }

        Storage.set('executions', executions);
        return execution;
    },

    deleteExecution(id) {
        const executions = this.getExecutions();
        const filtered = executions.filter(e => e.id !== id);
        Storage.set('executions', filtered);
        return true;
    }
};

// ========================================
// UTILITY FUNCTIONS
// ========================================
const Utils = {
    // Formatar data
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // Gerar ID único
    generateId() {
        return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    },

    // Converter arquivo para base64
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    // Redimensionar imagem
    resizeImage(base64, maxWidth = 800) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = base64;
        });
    }
};

// Inicializar tema e DB ao carregar
document.addEventListener('DOMContentLoaded', () => {
    Theme.init();
    DB.init();
});
