# Fluxo Finance

Sistema de gestão financeira com autenticação JWT simulada, tema escuro/claro e gerenciamento de usuários.

## 🚀 Características

- **Autenticação simulada** com JWT e timeout de sessão (10 minutos de inatividade)
- **Sistema de temas** (claro/escuro) com detecção automática da preferência do sistema
- **Animações suaves** usando Motion React
- **Gerenciamento completo de usuários** (CRUD)
- **Proteção de rotas** baseada em autenticação
- **Interface responsiva** com Tailwind CSS
- **Armazenamento local** para dados e sessões

## 🎯 Funcionalidades Principais

### Autenticação
- Login com email e senha
- Sessão com timeout automático após 10 minutos de inatividade
- Logout manual
- Proteção de rotas privadas

### Gerenciamento de Usuários
- **Visualizar**: Lista todos os usuários do sistema
- **Criar**: Adicionar novos usuários (admin/usuário comum)
- **Editar**: Modificar informações do usuário (nome e role)
- **Alterar senha**: Redefinir senha de qualquer usuário
- **Excluir**: Remover usuários do sistema

### Perfil do Usuário
- Visualizar informações pessoais
- Alterar própria senha (com validação da senha atual)

### Sistema de Temas
- Tema claro/escuro
- Toggle animado
- Detecção automática da preferência do sistema
- Persistência no localStorage

## 👥 Usuários Padrão

O sistema vem com 2 usuários administradores pré-configurados:

```
Email: admin@duarte.app
Senha: Asdf@1357

Email: carlos@duarte.app  
Senha: Kepchup@211221
```

Ambos têm privilégios completos de administrador.

## 🛠 Tecnologias Utilizadas

- **Next.js 15** - Framework React
- **TypeScript** - Linguagem de programação
- **Tailwind CSS v4** - Estilização
- **Motion React** - Animações
- **React Context API** - Gerenciamento de estado
- **localStorage** - Persistência de dados

## 📦 Como executar

1. **Instalar dependências:**
```bash
npm install
```

2. **Executar em modo de desenvolvimento:**
```bash
npm run dev
```

3. **Abrir no navegador:**
```
http://localhost:3000
```

## 🏗 Estrutura do Projeto

```
src/
├── app/                    # Pages (App Router)
│   ├── dashboard/         # Área autenticada
│   │   ├── users/        # Gerenciamento de usuários
│   │   ├── profile/      # Perfil do usuário
│   │   └── layout.tsx    # Layout do dashboard
│   ├── login/            # Página de login
│   └── layout.tsx        # Layout raiz
├── components/            # Componentes reutilizáveis
├── contexts/             # Context providers
├── hooks/               # Custom hooks
├── types/               # Definições TypeScript
└── utils/               # Utilitários (auth, localStorage)
```

## 🔒 Segurança

- Senhas são "hasheadas" (simulação com btoa + salt)
- Sessões expiram automaticamente
- Validação de dados no frontend
- Proteção contra auto-exclusão de usuários

## 🎨 Animações

Todas as interações incluem animações suaves:
- Fade in/out em modais
- Scale em botões
- Slide em sidebars
- Loading spinners animados
- Transições de tema

## 💾 Armazenamento

Todos os dados são salvos no `localStorage`:
- Usuários e senhas
- Sessão atual
- Token de autenticação
- Configurações de tema
- Última atividade

## 🔮 Futuras Melhorias

- Integração com API real
- Criptografia mais robusta
- Reset de senha por email
- Logs de auditoria
- Exportação de dados
- Dashboard com gráficos

---

**Desenvolvido com ❤️ usando Next.js, TypeScript e Motion React**
