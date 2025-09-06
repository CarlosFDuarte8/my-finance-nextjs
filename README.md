# 🌊 WaveFin - Sistema de Controle Financeiro Pessoal

Um sistema moderno e completo para controle financeiro pessoal, desenvolvido com **React**, **TypeScript**, **Next.js** e **Tailwind CSS**. O WaveFin oferece uma interface intuitiva e responsiva para gerenciar receitas, despesas, metas financeiras e arquivamento de comprovantes.

## ✨ Características Principais

### 💰 Gestão Financeira Completa
- **Receitas**: Controle de entradas com status automático (a receber, recebido, atrasado)
- **Despesas**: Gestão de saídas com status automático (a vencer, vencido, pago, cancelado)
- **Competências**: Organização mensal com indicadores de pendências
- **Metas**: Sistema de economia com acompanhamento de progresso

### 🎨 Interface Moderna
- **Tema Claro/Escuro**: Alternância suave entre temas
- **Animações**: Transições elegantes com Framer Motion
- **Responsivo**: Funciona perfeitamente em desktop e mobile
- **Acessibilidade**: Navegação por teclado e compatibilidade com leitores de tela

### 📊 Dashboard Inteligente
- **Resumo Mensal**: Totais de receitas, despesas e saldo
- **Indicadores**: Alertas de pendências e status da competência
- **Categorização**: Visualização por categorias com gráficos
- **Progresso de Metas**: Acompanhamento visual do desenvolvimento

### 📎 Arquivamento
- **Upload de Comprovantes**: Suporte a PDF, JPG, PNG
- **Preview**: Visualização rápida de documentos
- **Organização**: Anexos vinculados a transações específicas

## 🚀 Stack Tecnológica

### Frontend
- **React 19** + **TypeScript**
- **Next.js 15** (App Router)
- **Tailwind CSS** com tema customizado
- **Framer Motion** para animações
- **Lucide React** para ícones

### Estado e Dados  
- **Zustand** para gerenciamento de estado
- **IndexedDB** (via Dexie) para armazenamento local
- **React Hook Form** + **Zod** para formulários
- **TanStack Query** para cache e sincronização

### Utilitários
- **date-fns** para manipulação de datas (pt-BR)
- **class-variance-authority** para componentes variantes
- **clsx** + **tailwind-merge** para classes condicionais

## 📦 Instalação e Execução

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn

### Passos

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd fluxo-finance

# Instale as dependências
npm install

# Execute em desenvolvimento
npm run dev

# Build para produção
npm run build
npm start
```

A aplicação estará disponível em `http://localhost:3000`

## 🎯 Funcionalidades Implementadas

### ✅ Core System
- [x] Sistema de autenticação mock
- [x] Tema claro/escuro persistente
- [x] Armazenamento IndexedDB
- [x] Gerenciamento de estado com Zustand
- [x] Seed de dados iniciais

### ✅ Interface
- [x] Layout responsivo com sidebar
- [x] Seletor de competências
- [x] Dashboard com cards estatísticos
- [x] Componentes UI reutilizáveis
- [x] Sistema de badges para status

### ✅ Dados Base
- [x] Categorias pré-definidas (receitas e despesas)
- [x] Competências automáticas
- [x] Meta de exemplo
- [x] Cálculos de resumo mensal

## 🔄 Regras de Negócio

### Competências
- **Ativa**: A competência selecionada no header determina os dados exibidos
- **Pendente**: Competência com receitas/despesas não resolvidas
- **Fechamento**: Só pode ser fechada sem pendências

### Status Automáticos
- **Receitas**: `a-receber` → `atrasado` (data passou) → `recebido` (manual)
- **Despesas**: `a-vencer` → `vencido` (data passou) → `pago` (manual)

### Cálculos
- **Saldo**: Receitas recebidas - Despesas pagas
- **Pendências**: Count de itens não resolvidos
- **Progresso de Metas**: Acumulado / Valor alvo * 100

## 🎨 Sistema de Cores

### Light Theme
```css
--background: #f9fafb
--card: #ffffff
--primary: #3b82f6
--status-positive: #22c55e
--status-negative: #ef4444
--status-pending: #f59e0b
```

### Dark Theme  
```css
--background: #0f1117
--card: #1a1d24
--primary: #60a5fa
--status-positive: #4ade80
--status-negative: #f87171
--status-pending: #fbbf24
```

## 📱 Responsividade

- **Desktop**: Layout completo com sidebar fixa
- **Tablet**: Sidebar colapsável com overlay
- **Mobile**: Menu hamburguer com animações

## 🔧 Scripts Disponíveis

```bash
npm run dev        # Desenvolvimento com Turbopack
npm run build      # Build de produção
npm run start      # Servidor de produção  
npm run lint       # Verificação de código
npm test          # Testes (futuro)
```

## 📁 Estrutura do Projeto

```
src/
├── app/                    # Next.js App Router
│   ├── dashboard/         # Páginas do dashboard
│   ├── login/            # Página de login
│   └── globals.css       # Estilos globais
├── components/           # Componentes React
│   ├── ui/              # Componentes base (Button, Card, etc.)
│   ├── finance/         # Componentes financeiros
│   └── layout/          # Layouts da aplicação
├── contexts/            # Context providers
├── hooks/               # Custom hooks
├── interfaces/          # Interfaces TypeScript
├── storage/             # Camada de dados
├── store/               # Estado global (Zustand)
├── types/               # Definições de tipos
└── utils/               # Utilitários e helpers
```

## 🎯 Próximos Passos

### 🔄 Em Desenvolvimento
- [ ] Formulários para CRUD de receitas/despesas
- [ ] Sistema de categorias customizáveis
- [ ] Gestão completa de metas com aportes
- [ ] Upload e preview de arquivos
- [ ] Filtros e busca avançada

### 📊 Funcionalidades Futuras
- [ ] Gráficos interativos (Chart.js/Recharts)
- [ ] Relatórios em PDF
- [ ] Importação/exportação CSV
- [ ] Backup/restore de dados
- [ ] PWA (aplicativo offline)

### 🔒 Melhorias Técnicas
- [ ] Testes unitários (Vitest)
- [ ] Testes E2E (Playwright)
- [ ] API real opcional
- [ ] Validação de formulários
- [ ] Error boundaries

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Autor

**Carlos Duarte**
- GitHub: [@carlosduarte](https://github.com/carlosduarte)
- Email: contato@exemplo.com

---

⭐ **WaveFin** - Sua jornada financeira começa aqui! 🌊💰
