// ========================================
// PAINEL DO MANTENEDOR
// ========================================

let currentExecution = null;
let cameraStream = null;

// ========================================
// INICIALIZAÇÃO
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Proteger página
    if (!Auth.protect('mantenedor')) return;

    initMantenedorPanel();
});

function initMantenedorPanel() {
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

    // Botão voltar
    const backBtn = document.getElementById('backToListBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (currentExecution) {
                if (confirm('Deseja voltar? O progresso será salvo.')) {
                    saveCurrentExecution();
                    currentExecution = null;
                    switchView('atividades');
                }
            } else {
                switchView('atividades');
            }
        });
    }

    // Botão finalizar execução
    const finishBtn = document.getElementById('finishExecutionBtn');
    if (finishBtn) {
        finishBtn.addEventListener('click', () => {
            finishExecution();
        });
    }

    // Carregar view inicial
    switchView('atividades');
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
    if (viewName === 'atividades') {
        loadActivitiesList();
    } else if (viewName === 'concluidas') {
        loadCompletedList();
    }
}

// ========================================
// LISTA DE ATIVIDADES
// ========================================
function loadActivitiesList() {
    const container = document.getElementById('activitiesList');
    if (!container) return;

    const activities = DB.getActivities().filter(a => a.status === 'active');

    if (activities.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-text">Nenhuma atividade disponível</div>
                <div class="empty-state-subtext">Aguarde o administrador criar atividades</div>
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
            </div>
            <div class="activity-actions">
                <button class="btn btn-primary" onclick="startExecution('${activity.id}')">▶️ Iniciar Execução</button>
            </div>
        `;
        container.appendChild(activityEl);
    });
}

// ========================================
// INICIAR EXECUÇÃO
// ========================================
window.startExecution = function(activityId) {
    const activity = DB.getActivity(activityId);
    if (!activity) {
        Notification.error('Atividade não encontrada');
        return;
    }

    // Criar nova execução
    currentExecution = {
        id: Utils.generateId(),
        activityId: activity.id,
        activityName: activity.name,
        executedBy: Auth.getCurrentUser().email,
        status: 'in_progress',
        startedAt: new Date().toISOString(),
        steps: activity.steps.map(step => ({
            id: step.id,
            title: step.title,
            description: step.description,
            exampleImage: step.image,
            completed: false,
            observation: '',
            images: []
        }))
    };

    // Salvar execução
    saveCurrentExecution();

    // Ir para view de execução
    renderExecutionView();
    switchView('executar');

    Notification.success('Execução iniciada!');
};

// ========================================
// RENDERIZAR VIEW DE EXECUÇÃO
// ========================================
function renderExecutionView() {
    if (!currentExecution) return;

    // Título
    const title = document.getElementById('executionTitle');
    if (title) {
        title.textContent = currentExecution.activityName;
    }

    // Progresso
    updateProgress();

    // Lista de etapas
    const container = document.getElementById('stepsList');
    if (!container) return;

    container.innerHTML = '';

    currentExecution.steps.forEach((step, index) => {
        const stepEl = document.createElement('div');
        stepEl.className = 'execution-step' + (step.completed ? ' completed' : '');
        stepEl.innerHTML = `
            <div class="execution-step-header">
                <div class="step-status-icon">
                    ${step.completed ? '✅' : (index + 1)}
                </div>
                <div class="execution-step-info">
                    <div class="execution-step-title">${step.title}</div>
                    ${step.description ? `<div class="execution-step-desc">${step.description}</div>` : ''}
                </div>
            </div>
            <div class="step-actions">
                ${!step.completed ? `
                    <button class="btn btn-primary" onclick="executeStep('${step.id}')">
                        ▶️ Executar Etapa
                    </button>
                ` : `
                    <button class="btn btn-success" disabled>
                        ✅ Concluída
                    </button>
                `}
            </div>
        `;
        container.appendChild(stepEl);
    });

    // Botão finalizar
    const finishBtn = document.getElementById('finishExecutionBtn');
    const allCompleted = currentExecution.steps.every(s => s.completed);
    if (finishBtn) {
        finishBtn.style.display = allCompleted ? 'block' : 'none';
    }
}

// ========================================
// ATUALIZAR PROGRESSO
// ========================================
function updateProgress() {
    if (!currentExecution) return;

    const completed = currentExecution.steps.filter(s => s.completed).length;
    const total = currentExecution.steps.length;
    const percentage = (completed / total) * 100;

    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        progressFill.style.width = percentage + '%';
    }

    const completedSteps = document.getElementById('completedSteps');
    if (completedSteps) {
        completedSteps.textContent = completed;
    }

    const totalSteps = document.getElementById('totalSteps');
    if (totalSteps) {
        totalSteps.textContent = total;
    }
}

// ========================================
// EXECUTAR ETAPA
// ========================================
window.executeStep = function(stepId) {
    const step = currentExecution.steps.find(s => s.id === stepId);
    if (!step) return;

    const modal = document.getElementById('stepModal');
    const modalBody = document.getElementById('stepModalBody');

    modalBody.innerHTML = `
        <h2>${step.title}</h2>
        ${step.description ? `<p style="color: var(--text-secondary); margin-bottom: 20px;">${step.description}</p>` : ''}

        ${step.exampleImage ? `
            <div style="margin-bottom: 20px;">
                <h3 style="margin-bottom: 10px;">📸 Imagem de Exemplo:</h3>
                <img src="${step.exampleImage}" alt="Exemplo" style="max-width: 100%; border-radius: 8px; border: 2px solid var(--border-color);">
            </div>
        ` : ''}

        <div class="form-group">
            <label>📷 Anexar Fotos</label>
            <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                <button class="btn btn-primary" onclick="openCamera('${stepId}')" style="flex: 1;">📸 Tirar Foto</button>
                <button class="btn btn-info" onclick="selectFromGallery('${stepId}')" style="flex: 1;">🖼️ Galeria</button>
            </div>
            <input type="file" id="galleryInput_${stepId}" accept="image/*" style="display:none;" onchange="handleGalleryImage('${stepId}', this)">
            <div id="imagePreview_${stepId}" style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px;">
                ${step.images.map((img, idx) => `
                    <div style="position: relative;">
                        <img src="${img}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid var(--border-color);">
                        <button onclick="removeStepImage('${stepId}', ${idx})" style="position: absolute; top: -8px; right: -8px; background: var(--danger); color: white; border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; font-size: 12px;">✕</button>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="form-group">
            <label for="stepObservation_${stepId}">💬 Observações</label>
            <textarea id="stepObservation_${stepId}" rows="3" placeholder="Adicione observações sobre esta etapa...">${step.observation || ''}</textarea>
        </div>

        <div style="display: flex; gap: 10px;">
            <button class="btn btn-success" onclick="completeStep('${stepId}')" style="flex: 1;">✅ Marcar como Concluída</button>
            <button class="btn btn-secondary" onclick="closeStepModal()">Cancelar</button>
        </div>
    `;

    modal.classList.add('show');
};

// ========================================
// CÂMERA
// ========================================
window.openCamera = function(stepId) {
    const cameraModal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
            cameraStream = stream;
            video.srcObject = stream;
            cameraModal.classList.add('show');

            // Botão capturar
            const captureBtn = document.getElementById('captureBtn');
            captureBtn.onclick = () => capturePhoto(stepId);

            // Botão cancelar
            const cancelBtn = document.getElementById('cancelCameraBtn');
            cancelBtn.onclick = () => {
                closeCameraModal();
            };
        })
        .catch(error => {
            console.error('Erro ao acessar câmera:', error);
            Notification.error('Não foi possível acessar a câmera');
        });
};

function capturePhoto(stepId) {
    const video = document.getElementById('cameraVideo');
    const canvas = document.getElementById('cameraCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.8);

    // Adicionar imagem à etapa
    const step = currentExecution.steps.find(s => s.id === stepId);
    if (step) {
        step.images.push(imageData);

        // Atualizar preview
        const preview = document.getElementById(`imagePreview_${stepId}`);
        if (preview) {
            const imgDiv = document.createElement('div');
            imgDiv.style.position = 'relative';
            imgDiv.innerHTML = `
                <img src="${imageData}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid var(--border-color);">
                <button onclick="removeStepImage('${stepId}', ${step.images.length - 1})" style="position: absolute; top: -8px; right: -8px; background: var(--danger); color: white; border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; font-size: 12px;">✕</button>
            `;
            preview.appendChild(imgDiv);
        }

        Notification.success('Foto capturada!');
    }

    closeCameraModal();
}

function closeCameraModal() {
    const cameraModal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    video.srcObject = null;
    cameraModal.classList.remove('show');
}

// ========================================
// GALERIA
// ========================================
window.selectFromGallery = function(stepId) {
    const input = document.getElementById(`galleryInput_${stepId}`);
    if (input) {
        input.click();
    }
};

window.handleGalleryImage = async function(stepId, input) {
    if (input.files.length === 0) return;

    const file = input.files[0];
    try {
        const base64 = await Utils.fileToBase64(file);
        const resized = await Utils.resizeImage(base64);

        // Adicionar imagem à etapa
        const step = currentExecution.steps.find(s => s.id === stepId);
        if (step) {
            step.images.push(resized);

            // Atualizar preview
            const preview = document.getElementById(`imagePreview_${stepId}`);
            if (preview) {
                const imgDiv = document.createElement('div');
                imgDiv.style.position = 'relative';
                imgDiv.innerHTML = `
                    <img src="${resized}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid var(--border-color);">
                    <button onclick="removeStepImage('${stepId}', ${step.images.length - 1})" style="position: absolute; top: -8px; right: -8px; background: var(--danger); color: white; border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; font-size: 12px;">✕</button>
                `;
                preview.appendChild(imgDiv);
            }

            Notification.success('Imagem adicionada!');
        }
    } catch (error) {
        console.error('Erro ao processar imagem:', error);
        Notification.error('Erro ao processar imagem');
    }

    input.value = '';
};

// ========================================
// REMOVER IMAGEM
// ========================================
window.removeStepImage = function(stepId, imageIndex) {
    const step = currentExecution.steps.find(s => s.id === stepId);
    if (step && step.images[imageIndex]) {
        step.images.splice(imageIndex, 1);

        // Reabrir modal para atualizar
        closeStepModal();
        setTimeout(() => executeStep(stepId), 100);
    }
};

// ========================================
// COMPLETAR ETAPA
// ========================================
window.completeStep = function(stepId) {
    const step = currentExecution.steps.find(s => s.id === stepId);
    if (!step) return;

    // Obter observação
    const obsInput = document.getElementById(`stepObservation_${stepId}`);
    if (obsInput) {
        step.observation = obsInput.value.trim();
    }

    // Marcar como concluída
    step.completed = true;

    // Salvar
    saveCurrentExecution();

    // Fechar modal
    closeStepModal();

    // Atualizar view
    renderExecutionView();

    Notification.success('Etapa concluída!');
};

// ========================================
// FECHAR MODALS
// ========================================
window.closeStepModal = function() {
    const modal = document.getElementById('stepModal');
    if (modal) {
        modal.classList.remove('show');
    }
};

// ========================================
// SALVAR EXECUÇÃO
// ========================================
function saveCurrentExecution() {
    if (currentExecution) {
        DB.saveExecution(currentExecution);
    }
}

// ========================================
// FINALIZAR EXECUÇÃO
// ========================================
function finishExecution() {
    if (!currentExecution) return;

    const allCompleted = currentExecution.steps.every(s => s.completed);
    if (!allCompleted) {
        Notification.error('Complete todas as etapas antes de finalizar');
        return;
    }

    if (!confirm('Deseja finalizar esta execução?')) return;

    currentExecution.status = 'completed';
    currentExecution.completedAt = new Date().toISOString();

    saveCurrentExecution();

    Notification.success('Execução finalizada com sucesso!');

    currentExecution = null;
    switchView('concluidas');
}

// ========================================
// LISTA DE CONCLUÍDAS
// ========================================
function loadCompletedList() {
    const container = document.getElementById('completedList');
    if (!container) return;

    const executions = DB.getExecutions().filter(e =>
        e.status === 'completed' && e.executedBy === Auth.getCurrentUser().email
    );

    if (executions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✅</div>
                <div class="empty-state-text">Nenhuma atividade concluída</div>
                <div class="empty-state-subtext">Execute atividades para vê-las aqui</div>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    executions.forEach(execution => {
        const executionEl = document.createElement('div');
        executionEl.className = 'history-item';

        let stepsHtml = '';
        execution.steps.forEach(step => {
            let imagesHtml = '';
            if (step.images && step.images.length > 0) {
                imagesHtml = `
                    <div class="history-step-images">
                        ${step.images.map(img => `<img src="${img}" alt="Foto" onclick="viewImage('${img}')">`).join('')}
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
                <div class="history-title">${execution.activityName}</div>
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
// VISUALIZAR IMAGEM
// ========================================
window.viewImage = function(imageSrc) {
    const modal = document.getElementById('stepModal');
    const modalBody = document.getElementById('stepModalBody');

    modalBody.innerHTML = `
        <img src="${imageSrc}" style="max-width: 100%; border-radius: 8px;">
        <button class="btn btn-secondary" onclick="closeStepModal()" style="margin-top: 20px; width: 100%;">Fechar</button>
    `;

    modal.classList.add('show');
};

// ========================================
// MODALS
// ========================================
const stepModal = document.getElementById('stepModal');
if (stepModal) {
    const closeBtn = stepModal.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeStepModal);
    }

    stepModal.addEventListener('click', (e) => {
        if (e.target === stepModal) {
            closeStepModal();
        }
    });
}

const cameraModal = document.getElementById('cameraModal');
if (cameraModal) {
    const closeBtn = cameraModal.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeCameraModal);
    }

    cameraModal.addEventListener('click', (e) => {
        if (e.target === cameraModal) {
            closeCameraModal();
        }
    });
}
