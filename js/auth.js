// ========================================
// AUTHENTICATION SYSTEM
// ========================================

const Auth = {
    // Fazer login
    async login(email, password, role) {
        if (CONFIG.DEMO_MODE) {
            return this.demoLogin(email, password, role);
        } else {
            return this.supabaseLogin(email, password, role);
        }
    },

    // Login modo demo
    demoLogin(email, password, role) {
        const users = CONFIG.DEMO_USERS;
        const user = users[role];

        if (user && user.email === email && user.password === password) {
            const session = {
                user: {
                    email: email,
                    role: role,
                    id: role === 'admin' ? 'admin-001' : 'manut-001'
                },
                token: 'demo-token-' + Date.now()
            };

            Storage.set('session', session);
            return { success: true, session };
        }

        return { success: false, error: 'Email ou senha incorretos' };
    },

    // Login com Supabase
    async supabaseLogin(email, password, role) {
        // TODO: Implementar quando tiver Supabase configurado
        try {
            // const { data, error } = await supabase.auth.signInWithPassword({
            //     email,
            //     password
            // });

            return { success: false, error: 'Supabase não configurado. Use o modo demo.' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Fazer logout
    logout() {
        Storage.remove('session');
        window.location.href = 'index.html';
    },

    // Obter sessão atual
    getSession() {
        return Storage.get('session', null);
    },

    // Verificar se está logado
    isAuthenticated() {
        const session = this.getSession();
        return session && session.user;
    },

    // Verificar role
    hasRole(role) {
        const session = this.getSession();
        return session && session.user && session.user.role === role;
    },

    // Proteger página (redireciona se não estiver logado)
    protect(requiredRole = null) {
        if (!this.isAuthenticated()) {
            window.location.href = 'index.html';
            return false;
        }

        if (requiredRole && !this.hasRole(requiredRole)) {
            Notification.error('Você não tem permissão para acessar esta página');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return false;
        }

        return true;
    },

    // Obter usuário atual
    getCurrentUser() {
        const session = this.getSession();
        return session ? session.user : null;
    }
};

// ========================================
// PÁGINA DE LOGIN
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Só executa na página de login
    if (!window.location.pathname.includes('admin.html') &&
        !window.location.pathname.includes('mantenedor.html')) {

        initLoginPage();
    }
});

function initLoginPage() {
    // Verificar se já está logado
    if (Auth.isAuthenticated()) {
        const user = Auth.getCurrentUser();
        if (user.role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'mantenedor.html';
        }
        return;
    }

    // Tabs
    const tabs = document.querySelectorAll('.tab');
    const forms = document.querySelectorAll('.login-form');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;

            tabs.forEach(t => t.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(`${targetTab}Form`).classList.add('active');
        });
    });

    // Form Admin
    const adminForm = document.getElementById('adminForm');
    if (adminForm) {
        adminForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('adminEmail').value;
            const password = document.getElementById('adminPassword').value;

            const result = await Auth.login(email, password, 'admin');

            if (result.success) {
                Notification.success('Login realizado com sucesso!');
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 1000);
            } else {
                Notification.error(result.error || 'Erro ao fazer login');
            }
        });
    }

    // Form Mantenedor
    const mantenedorForm = document.getElementById('mantenedorForm');
    if (mantenedorForm) {
        mantenedorForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('mantenedorEmail').value;
            const password = document.getElementById('mantenedorPassword').value;

            const result = await Auth.login(email, password, 'mantenedor');

            if (result.success) {
                Notification.success('Login realizado com sucesso!');
                setTimeout(() => {
                    window.location.href = 'mantenedor.html';
                }, 1000);
            } else {
                Notification.error(result.error || 'Erro ao fazer login');
            }
        });
    }
}
