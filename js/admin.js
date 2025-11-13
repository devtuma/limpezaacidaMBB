// ========================================
// PAINEL DO ADMINISTRADOR
// ========================================

let currentActivity = null;

// ========================================
// INICIALIZAÇÃO
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Proteger página
    if (!Auth.protect('admin')) return;

    initAdminPanel();
});

function initAdminPanel() {
    const user = Auth.getCurrentUser();

    // Mostrar email do usuário
    const userEmail = document.getElementById('userEmail');
    if (userEmail) {
        userEmail.textContent = user.email;
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Deseja realmente sair?')) {
                Auth.logout();
            }
        });
    }

    // Navigation tabs
    const navTabs = document.querySelectorAll('.nav-tab');
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const view = tab.dataset.view;
            switchView(view);
        });
    });

    // Forms
    setupCreateActivityForm();
    setupAddStepForm();

    // Carregar view inicial
    switchView('criar');
}

// ========================================
// NAVEGAÇÃO ENTRE VIEWS
// ========================================
function switchView(viewName) {
    // Atualizar tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.view === viewName) {
            tab.classList.add('active');
        }
    });

    // Atualizar views
    document.querySelectorAll('.view-content').forEach(view => {
        view.classList.remove('active');
    });

    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) {
        targetView.classList.add('active');
    }

    // Carregar dados da view
    if (viewName === 'gerenciar') {
        loadActivitiesList();
    } else if (viewName === 'historico') {
        loadHistoryList();
    }
}

// ========================================
// CRIAR ATIVIDADE
// ========================================
function setupCreateActivityForm() {
    const form = document.getElementById('createActivityForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('activityName').value.trim();
        const description = document.getElementById('activityDescription').value.trim();

        if (!name) {
            Notification.error('Digite o nome da atividade');
            return;
        }

        // Criar nova atividade
        currentActivity = {
            id: Utils.generateId(),
            name,
            description,
            steps: [],
            status: 'draft',
            createdAt: new Date().toISOString(),
            createdBy: Auth.getCurrentUser().id
        };

        // Mostrar card de etapas
        document.getElementById('currentActivityName').textContent = name;
        document.getElementById('stepsCard').style.display = 'block';

        // Limpar formulário
        form.reset();

        Notification.success('Atividade criada! Agora adicione as etapas.');
    });
}

// ========================================
// ADICIONAR ETAPAS
// ========================================
function setupAddStepForm() {
    const form = document.getElementById('addStepForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('stepTitle').value.trim();
        const description = document.getElementById('stepDescription').value.trim();
        const imageInput = document.getElementById('stepImage');

        if (!title) {
            Notification.error('Digite o título da etapa');
            return;
        }

        const step = {
            id: Utils.generateId(),
            title,
            description,
            image: null
        };

        // Processar imagem se tiver
        if (imageInput.files.length > 0) {
            const file = imageInput.files[0];
            try {
                const base64 = await Utils.fileToBase64(file);
                step.image = await Utils.resizeImage(base64);
            } catch (error) {
                console.error('Erro ao processar imagem:', error);
                Notification.error('Erro ao processar imagem');
                return;
            }
        }

        // Adicionar etapa
        currentActivity.steps.push(step);

        // Atualizar lista de etapas
        renderStepsList();

        // Limpar formulário
        form.reset();

        Notification.success('Etapa adicionada!');
    });

    // Botão de finalizar
    const finishBtn = document.getElementById('finishActivityBtn');
    if (finishBtn) {
        finishBtn.addEventListener('click', () => {
            if (!currentActivity || currentActivity.steps.length === 0) {
                Notification.error('Adicione pelo menos uma etapa antes de finalizar');
                return;
            }

            // Salvar atividade
            currentActivity.status = 'active';
            DB.saveActivity(currentActivity);

            Notification.success('Atividade publicada com sucesso!');

            // Resetar
            currentActivity = null;
            document.getElementById('stepsCard').style.display = 'none';
            document.getElementById('stepsList').innerHTML = '';
        });
    }
}

// ========================================
// RENDERIZAR LISTA DE ETAPAS
// ========================================
function renderStepsList() {
    const container = document.getElementById('stepsList');
    if (!container || !currentActivity) return;

    container.innerHTML = '';

    if (currentActivity.steps.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 20px;">Nenhuma etapa adicionada ainda</p>';
        return;
    }

    currentActivity.steps.forEach((step, index) => {
        const stepEl = document.createElement('div');
        stepEl.className = 'step-item';
        stepEl.innerHTML = `
            <div class="step-header">
                <div style="display: flex; align-items: center; flex: 1;">
                    <div class="step-number">${index + 1}</div>
                    <div class="step-title">${step.title}</div>
                </div>
                <button class="btn btn-danger" onclick="removeStep('${step.id}')">🗑️ Remover</button>
            </div>
            ${step.description ? `<div class="step-description">${step.description}</div>` : ''}
            ${step.image ? `
                <div class="step-image">
                    <img src="${step.image}" alt="Exemplo" style="max-width: 200px;">
                </div>
            ` : ''}
        `;
        container.appendChild(stepEl);
    });
}

// Remover etapa
window.removeStep = function(stepId) {
    if (!confirm('Deseja remover esta etapa?')) return;

    const index = currentActivity.steps.findIndex(s => s.id === stepId);
    if (index >= 0) {
        currentActivity.steps.splice(index, 1);
        renderStepsList();
        Notification.success('Etapa removida');
    }
};

// ========================================
// GERENCIAR ATIVIDADES
// ========================================
function loadActivitiesList() {
    const container = document.getElementById('activitiesList');
    if (!container) return;

    const activities = DB.getActivities().filter(a => a.status === 'active');

    if (activities.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-text">Nenhuma atividade criada</div>
                <div class="empty-state-subtext">Crie sua primeira atividade na aba "Criar Atividade"</div>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    activities.forEach(activity => {
        const activityEl = document.createElement('div');
        activityEl.className = 'activity-item';
        activityEl.innerHTML = `
            <div class="activity-header">
                <div class="activity-title">${activity.name}</div>
            </div>
            ${activity.description ? `<div class="activity-description">${activity.description}</div>` : ''}
            <div class="activity-meta">
                <span>📝 ${activity.steps.length} etapa(s)</span>
                <span>📅 Criada em ${Utils.formatDate(activity.createdAt)}</span>
            </div>
            <div class="activity-actions">
                <button class="btn btn-info" onclick="viewActivity('${activity.id}')">👁️ Visualizar</button>
                <button class="btn btn-danger" onclick="deleteActivity('${activity.id}')">🗑️ Excluir</button>
            </div>
        `;
        container.appendChild(activityEl);
    });
}

// Visualizar atividade
window.viewActivity = function(activityId) {
    const activity = DB.getActivity(activityId);
    if (!activity) return;

    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');

    let stepsHtml = '';
    activity.steps.forEach((step, index) => {
        stepsHtml += `
            <div class="step-item" style="margin-bottom: 15px;">
                <div style="display: flex; align-items: center; margin-bottom: 10px;">
                    <div class="step-number">${index + 1}</div>
                    <div class="step-title" style="margin-left: 15px;">${step.title}</div>
                </div>
                ${step.description ? `<div class="step-description">${step.description}</div>` : ''}
                ${step.image ? `
                    <div class="step-image">
                        <img src="${step.image}" alt="Exemplo" style="max-width: 100%; margin-top: 10px;">
                    </div>
                ` : ''}
            </div>
        `;
    });

    modalBody.innerHTML = `
        <h2>${activity.name}</h2>
        ${activity.description ? `<p style="color: var(--text-secondary); margin-bottom: 20px;">${activity.description}</p>` : ''}
        <h3 style="margin-top: 20px; margin-bottom: 15px;">Etapas:</h3>
        ${stepsHtml}
    `;

    modal.classList.add('show');
};

// Excluir atividade
window.deleteActivity = function(activityId) {
    if (!confirm('Deseja realmente excluir esta atividade?')) return;

    DB.deleteActivity(activityId);
    loadActivitiesList();
    Notification.success('Atividade excluída');
};

// ========================================
// HISTÓRICO
// ========================================
function loadHistoryList() {
    const container = document.getElementById('historyList');
    if (!container) return;

    const executions = DB.getExecutions().filter(e => e.status === 'completed');

    if (executions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📊</div>
                <div class="empty-state-text">Nenhuma execução concluída</div>
                <div class="empty-state-subtext">As execuções dos mantenedores aparecerão aqui</div>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    executions.forEach(execution => {
        const activity = DB.getActivity(execution.activityId);
        if (!activity) return;

        const executionEl = document.createElement('div');
        executionEl.className = 'history-item';

        let stepsHtml = '';
        execution.steps.forEach(step => {
            let imagesHtml = '';
            if (step.images && step.images.length > 0) {
                imagesHtml = `
                    <div class="history-step-images">
                        ${step.images.map(img => `<img src="${img}" alt="Foto">`).join('')}
                    </div>
                `;
            }

            stepsHtml += `
                <div class="history-step">
                    <div class="history-step-title">✅ ${step.title}</div>
                    ${step.observation ? `<div class="history-step-obs">💬 ${step.observation}</div>` : ''}
                    ${imagesHtml}
                </div>
            `;
        });

        executionEl.innerHTML = `
            <div class="history-header">
                <div>
                    <div class="history-title">${activity.name}</div>
                    <div class="history-executor">👤 Executado por: ${execution.executedBy}</div>
                </div>
                <div class="history-date">${Utils.formatDate(execution.completedAt)}</div>
            </div>
            <div class="history-steps-summary">
                ${stepsHtml}
            </div>
        `;
        container.appendChild(executionEl);
    });
}

// ========================================
// MODAL
// ========================================
const modal = document.getElementById('modal');
if (modal) {
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
}
