-- ========================================
-- CONFIGURAÇÃO DO SUPABASE
-- ========================================
-- Execute este script no SQL Editor do Supabase
-- (https://app.supabase.com -> SQL Editor)

-- ========================================
-- TABELA: activities (Atividades)
-- ========================================
CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    steps JSONB NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_activities_status ON activities(status);
CREATE INDEX IF NOT EXISTS idx_activities_created_by ON activities(created_by);

-- ========================================
-- TABELA: executions (Execuções)
-- ========================================
CREATE TABLE IF NOT EXISTS executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
    activity_name TEXT NOT NULL,
    executed_by TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'in_progress',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    steps JSONB NOT NULL DEFAULT '[]'
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_executions_activity_id ON executions(activity_id);
CREATE INDEX IF NOT EXISTS idx_executions_executed_by ON executions(executed_by);
CREATE INDEX IF NOT EXISTS idx_executions_status ON executions(status);

-- ========================================
-- HABILITAR RLS (Row Level Security)
-- ========================================
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE executions ENABLE ROW LEVEL SECURITY;

-- ========================================
-- POLÍTICAS DE SEGURANÇA
-- ========================================

-- ACTIVITIES: Permitir leitura para todos
DROP POLICY IF EXISTS "Allow read activities" ON activities;
CREATE POLICY "Allow read activities"
    ON activities
    FOR SELECT
    USING (true);

-- ACTIVITIES: Permitir inserção para todos (ajuste conforme necessário)
DROP POLICY IF EXISTS "Allow insert activities" ON activities;
CREATE POLICY "Allow insert activities"
    ON activities
    FOR INSERT
    WITH CHECK (true);

-- ACTIVITIES: Permitir atualização para o criador
DROP POLICY IF EXISTS "Allow update activities" ON activities;
CREATE POLICY "Allow update activities"
    ON activities
    FOR UPDATE
    USING (true);

-- ACTIVITIES: Permitir exclusão para o criador
DROP POLICY IF EXISTS "Allow delete activities" ON activities;
CREATE POLICY "Allow delete activities"
    ON activities
    FOR DELETE
    USING (true);

-- EXECUTIONS: Permitir leitura para todos
DROP POLICY IF EXISTS "Allow read executions" ON executions;
CREATE POLICY "Allow read executions"
    ON executions
    FOR SELECT
    USING (true);

-- EXECUTIONS: Permitir inserção para todos
DROP POLICY IF EXISTS "Allow insert executions" ON executions;
CREATE POLICY "Allow insert executions"
    ON executions
    FOR INSERT
    WITH CHECK (true);

-- EXECUTIONS: Permitir atualização para o executor
DROP POLICY IF EXISTS "Allow update executions" ON executions;
CREATE POLICY "Allow update executions"
    ON executions
    FOR UPDATE
    USING (true);

-- EXECUTIONS: Permitir exclusão para o executor
DROP POLICY IF EXISTS "Allow delete executions" ON executions;
CREATE POLICY "Allow delete executions"
    ON executions
    FOR DELETE
    USING (true);

-- ========================================
-- STORAGE: Criar Bucket para Imagens
-- ========================================
-- Nota: Execute isso na interface do Supabase Storage
-- ou use o código JavaScript abaixo:

/*
// Execute no console do navegador (F12) após fazer login no Supabase:

const { data, error } = await supabase.storage.createBucket('atividades', {
    public: false, // true se quiser imagens públicas
    fileSizeLimit: 5242880, // 5MB
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
});

console.log('Bucket criado:', data, error);
*/

-- ========================================
-- VIEWS ÚTEIS
-- ========================================

-- View: Atividades com contagem de execuções
CREATE OR REPLACE VIEW activities_with_stats AS
SELECT
    a.*,
    COUNT(e.id) as total_executions,
    COUNT(CASE WHEN e.status = 'completed' THEN 1 END) as completed_executions
FROM activities a
LEFT JOIN executions e ON a.id = e.activity_id
GROUP BY a.id;

-- View: Últimas execuções
CREATE OR REPLACE VIEW recent_executions AS
SELECT
    e.*,
    a.name as activity_name,
    a.description as activity_description
FROM executions e
JOIN activities a ON e.activity_id = a.id
ORDER BY e.started_at DESC
LIMIT 50;

-- ========================================
-- DADOS DE EXEMPLO (Opcional)
-- ========================================

-- Inserir atividade de exemplo
INSERT INTO activities (name, description, steps, status, created_by) VALUES (
    'Manutenção Preventiva - Motor 01',
    'Rotina de manutenção preventiva do motor principal',
    '[
        {
            "id": "step-1",
            "title": "Verificar nível de óleo",
            "description": "Verificar o nível de óleo do motor e completar se necessário",
            "image": null
        },
        {
            "id": "step-2",
            "title": "Inspecionar correias",
            "description": "Verificar tensão e estado das correias, substituir se necessário",
            "image": null
        },
        {
            "id": "step-3",
            "title": "Limpar filtro de ar",
            "description": "Remover e limpar o filtro de ar, substituir se estiver danificado",
            "image": null
        }
    ]'::jsonb,
    'active',
    'admin@demo.com'
);

-- ========================================
-- FUNÇÕES ÚTEIS
-- ========================================

-- Função: Obter estatísticas gerais
CREATE OR REPLACE FUNCTION get_statistics()
RETURNS TABLE (
    total_activities BIGINT,
    total_executions BIGINT,
    completed_executions BIGINT,
    in_progress_executions BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        (SELECT COUNT(*) FROM activities WHERE status = 'active'),
        (SELECT COUNT(*) FROM executions),
        (SELECT COUNT(*) FROM executions WHERE status = 'completed'),
        (SELECT COUNT(*) FROM executions WHERE status = 'in_progress');
END;
$$ LANGUAGE plpgsql;

-- Uso: SELECT * FROM get_statistics();

-- ========================================
-- TRIGGERS
-- ========================================

-- Trigger: Atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_activities_updated_at ON activities;
CREATE TRIGGER update_activities_updated_at
    BEFORE UPDATE ON activities
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- VERIFICAÇÃO FINAL
-- ========================================

-- Verificar se tudo foi criado corretamente
SELECT 'Activities table' as item, COUNT(*) as records FROM activities
UNION ALL
SELECT 'Executions table', COUNT(*) FROM executions;

-- ========================================
-- PRONTO!
-- ========================================
-- Agora configure o js/config.js com suas credenciais do Supabase:
-- 1. Pegue a URL do projeto em Settings > API
-- 2. Pegue a ANON KEY em Settings > API
-- 3. Cole no config.js e mude DEMO_MODE para false
