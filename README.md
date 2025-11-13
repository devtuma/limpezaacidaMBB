# 🔧 Sistema de Gerenciamento de Checklists de Manutenção

Sistema completo de gerenciamento de manutenção baseado em web, desenvolvido em **HTML, CSS e JavaScript puro**. Funciona 100% no navegador, sem necessidade de servidor backend (usa localStorage no modo demo ou Supabase em produção).

---

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Demo Online](#demo-online)
- [Tecnologias](#tecnologias)
- [Como Usar](#como-usar)
- [Configuração Supabase](#configuração-supabase)
- [Hospedagem](#hospedagem)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Casos de Uso](#casos-de-uso)

---

## 🎯 Sobre o Projeto

Este é um sistema profissional de gerenciamento de manutenção que permite:

- **Administradores**: Criar atividades de manutenção com etapas detalhadas e imagens de exemplo
- **Mantenedores**: Executar atividades no campo, registrando progresso, tirando fotos e adicionando observações
- **Rastreabilidade**: Histórico completo de todas as execuções com documentação visual

---

## ✨ Funcionalidades

### 👨‍💼 Painel do Administrador

- ✅ Criar novas atividades de manutenção
- ✅ Adicionar múltiplas etapas por atividade
- ✅ Anexar imagens de exemplo para cada etapa
- ✅ Visualizar histórico de execuções
- ✅ Ver fotos e observações dos mantenedores
- ✅ Excluir atividades

### 👷 Painel do Mantenedor

- ✅ Listar atividades disponíveis
- ✅ Executar atividades passo a passo
- ✅ Marcar etapas como concluídas
- ✅ **Tirar fotos da câmera do dispositivo**
- ✅ Selecionar fotos da galeria
- ✅ Adicionar observações em cada etapa
- ✅ Visualizar imagens de exemplo do admin
- ✅ Ver histórico de atividades concluídas

### 🎨 Recursos Gerais

- ✅ Tema claro/escuro
- ✅ Interface responsiva (mobile-friendly)
- ✅ Notificações visuais
- ✅ Armazenamento local (localStorage)
- ✅ Suporte para Supabase (backend opcional)
- ✅ Funciona offline (em modo demo)

---

## 🚀 Demo Online

### GitHub Pages

**URL**: [https://SEU-USUARIO.github.io/limpezaacidaMBB](https://SEU-USUARIO.github.io/limpezaacidaMBB)

### Credenciais de Teste (Modo Demo)

**Administrador:**
- Email: `admin@demo.com`
- Senha: `admin123`

**Mantenedor:**
- Email: `manut@demo.com`
- Senha: `manut123`

---

## 🛠️ Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Armazenamento**: localStorage (demo) ou Supabase (produção)
- **Câmera**: MediaDevices API
- **Imagens**: FileReader API, Canvas API
- **Design**: CSS Variables (tema claro/escuro)

---

## 📦 Como Usar

### Opção 1: Abrir Localmente

1. Clone o repositório:
```bash
git clone https://github.com/SEU-USUARIO/limpezaacidaMBB.git
cd limpezaacidaMBB
```

2. Abra o arquivo `index.html` no navegador:
```bash
# Linux/Mac
open index.html

# Windows
start index.html
```

### Opção 2: Usar um Servidor Local

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (npx http-server)
npx http-server
```

Depois acesse: `http://localhost:8000`

### Opção 3: Hospedar no GitHub Pages

1. Faça push do código para o GitHub
2. Vá em **Settings** > **Pages**
3. Selecione a branch `main` e pasta `/root`
4. Salve e aguarde alguns minutos
5. Acesse: `https://SEU-USUARIO.github.io/NOME-DO-REPO`

### Opção 4: Hospedar na Hostinger

1. Acesse o painel da Hostinger
2. Vá em **Gerenciador de Arquivos**
3. Faça upload de todos os arquivos para a pasta `public_html`
4. Acesse seu domínio

---

## 🔧 Configuração Supabase

### Passo 1: Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Crie uma conta (grátis)
3. Clique em **New Project**
4. Preencha:
   - Nome: `manutencao-app`
   - Password: (escolha uma senha forte)
   - Região: `South America (São Paulo)`

### Passo 2: Criar Tabelas

Execute no SQL Editor do Supabase:

```sql
-- Tabela de Atividades
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    steps JSONB NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    created_by TEXT NOT NULL
);

-- Tabela de Execuções
CREATE TABLE executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    activity_id UUID REFERENCES activities(id),
    activity_name TEXT NOT NULL,
    executed_by TEXT NOT NULL,
    status TEXT NOT NULL,
    started_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    steps JSONB NOT NULL
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE executions ENABLE ROW LEVEL SECURITY;

-- Políticas (permitir tudo por enquanto)
CREATE POLICY "Allow all" ON activities FOR ALL USING (true);
CREATE POLICY "Allow all" ON executions FOR ALL USING (true);
```

### Passo 3: Configurar Storage

1. Vá em **Storage** no menu lateral
2. Clique em **Create Bucket**
3. Nome: `atividades`
4. Desmarque **Public bucket** (ou marque, dependendo da sua preferência)
5. Crie as políticas de acesso:

```sql
-- Permitir upload de imagens
CREATE POLICY "Allow upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'atividades');

-- Permitir leitura de imagens
CREATE POLICY "Allow read" ON storage.objects FOR SELECT USING (bucket_id = 'atividades');
```

### Passo 4: Configurar o App

1. Abra o arquivo `js/config.js`
2. Localize as linhas:

```javascript
// MODO DEMO: usa localStorage ao invés de Supabase
// Mude para false quando tiver Supabase configurado
DEMO_MODE: true,

// SUPABASE CONFIGURATION (preencha quando tiver)
SUPABASE_URL: '',
SUPABASE_ANON_KEY: '',
```

3. Pegue suas credenciais no Supabase:
   - Vá em **Settings** > **API**
   - Copie a **URL** e a **anon public key**

4. Cole no config.js:

```javascript
DEMO_MODE: false,
SUPABASE_URL: 'https://seu-projeto.supabase.co',
SUPABASE_ANON_KEY: 'sua-chave-publica-aqui',
```

5. Adicione o SDK do Supabase no `index.html`, `admin.html` e `mantenedor.html`:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

---

## 📁 Estrutura do Projeto

```
limpezaacidaMBB/
│
├── index.html              # Página de login
├── admin.html              # Painel do administrador
├── mantenedor.html         # Painel do mantenedor
├── README.md               # Documentação
│
├── css/
│   └── style.css           # Estilos (tema claro/escuro)
│
├── js/
│   ├── config.js           # Configurações e helpers
│   ├── auth.js             # Sistema de autenticação
│   ├── admin.js            # Lógica do painel admin
│   └── mantenedor.js       # Lógica do painel mantenedor
│
└── images/
    └── (assets)
```

---

## 🎯 Casos de Uso Ideais

- 🔧 Manutenção de Equipamentos Industriais
- 🏭 Inspeção de Máquinas
- 🚗 Manutenção de Frota de Veículos
- 🏢 Limpeza e Manutenção Predial
- ⚡ Inspeção Elétrica
- 🔩 Montagem e Desmontagem de Peças
- 🏗️ Obras e Construção

---

## 🔒 Segurança

### Modo Demo (localStorage)

- ⚠️ Dados armazenados apenas no navegador
- ⚠️ Não compartilha dados entre dispositivos
- ⚠️ Dados perdidos ao limpar cache do navegador
- ✅ Ideal para testes e demonstrações

### Modo Supabase (Produção)

- ✅ Dados armazenados em servidor seguro
- ✅ Sincronização entre dispositivos
- ✅ Backup automático
- ✅ Autenticação real com email/senha
- ⚠️ Configure Row Level Security (RLS) corretamente

---

## 📱 Compatibilidade

- ✅ Chrome (Desktop e Mobile)
- ✅ Firefox (Desktop e Mobile)
- ✅ Safari (Desktop e Mobile)
- ✅ Edge
- ⚠️ Requer HTTPS para câmera (exceto localhost)

---

## 🚀 Próximos Passos

- [ ] Adicionar autenticação real com Supabase Auth
- [ ] Implementar notificações push
- [ ] Adicionar relatórios em PDF
- [ ] Sistema de agendamento de manutenções
- [ ] Dashboard com gráficos e estatísticas
- [ ] Integração com WhatsApp
- [ ] App mobile nativo (React Native)

---

## 📄 Licença

Este projeto está sob a licença MIT. Você pode usar, modificar e distribuir livremente.

---

## 👨‍💻 Autor

Desenvolvido com ❤️ para facilitar o trabalho de manutenção.

---

## 🆘 Suporte

Se tiver dúvidas ou problemas:

1. Verifique se está usando HTTPS (necessário para câmera)
2. Verifique o console do navegador (F12)
3. Confira se o Supabase está configurado corretamente
4. Tente usar o modo demo primeiro

---

## ⭐ Agradecimentos

- [Supabase](https://supabase.com) - Backend as a Service
- [MDN Web Docs](https://developer.mozilla.org) - Documentação Web
- Comunidade Open Source

---

**🎉 Pronto! Seu sistema está funcionando!**

Acesse `index.html` no navegador e comece a usar com as credenciais demo.
