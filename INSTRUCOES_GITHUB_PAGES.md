# 🚀 Como Publicar no GitHub Pages

## Passo 1: Push para o GitHub

```bash
# Adicionar todos os arquivos
git add .

# Criar commit
git commit -m "Sistema de manutenção completo"

# Push para o repositório
git push -u origin claude/maintenance-checklist-app-011CV5yBxUToXMQLLrUkNXAC
```

## Passo 2: Configurar GitHub Pages

1. Acesse seu repositório no GitHub
2. Vá em **Settings** (Configurações)
3. No menu lateral, clique em **Pages**
4. Em **Source**, selecione:
   - Branch: `claude/maintenance-checklist-app-011CV5yBxUToXMQLLrUkNXAC` (ou `main`)
   - Pasta: `/ (root)`
5. Clique em **Save**

## Passo 3: Aguardar Deploy

- GitHub levará alguns minutos para fazer o deploy
- Você verá uma mensagem verde quando estiver pronto
- URL será: `https://SEU-USUARIO.github.io/limpezaacidaMBB`

## Passo 4: Testar

1. Acesse a URL do GitHub Pages
2. Faça login com as credenciais demo:
   - Admin: `admin@demo.com` / `admin123`
   - Mantenedor: `manut@demo.com` / `manut123`

## ⚠️ IMPORTANTE: HTTPS para Câmera

A funcionalidade de câmera **só funciona em HTTPS** (ou localhost).

O GitHub Pages fornece HTTPS automaticamente, então a câmera funcionará perfeitamente!

## 🔧 Atualizar o Site

Sempre que fizer mudanças:

```bash
git add .
git commit -m "Descrição das mudanças"
git push
```

O GitHub Pages atualizará automaticamente em alguns minutos.

## 📱 Compartilhar

Envie o link para seus usuários:
- `https://SEU-USUARIO.github.io/limpezaacidaMBB`

Eles podem adicionar à tela inicial no celular para usar como app!

## 🎯 Modo Demo vs Produção

### Modo Demo (Atual)
- ✅ Funciona imediatamente
- ⚠️ Dados salvos apenas no navegador
- ⚠️ Não sincroniza entre dispositivos

### Modo Produção (com Supabase)
- ✅ Dados sincronizados entre todos os dispositivos
- ✅ Backup automático
- ✅ Autenticação real
- 🔧 Requer configuração do Supabase (veja README.md)

---

**🎉 Pronto! Seu app está online!**
