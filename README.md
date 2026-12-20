# CondoVivo — Portal de Gestão de Condomínio

Portal web completo de gestão condominial desenvolvido em **Angular 22** (standalone components, Signals, novo control flow `@if`/`@for`, `inject()`, rotas lazy-loaded e Reactive Forms) com interface responsiva, acessível e 100% em português (pt-BR).

![Captura de tela do CondoVivo — Painel Geral](docs/screenshot.png)

## Funcionalidades

- **Painel Geral (`/painel`)**:
  - 5 indicadores principais (Encomendas pendentes, Reservas na semana, Ocorrências abertas, Enquetes ativas e Saldo do fundo de reserva).
  - Gráfico SVG comparativo mensal de Receitas × Despesas e lista de próximas reservas.
  - **Mural de Avisos** com filtro por categoria (`Todos`, `Manutenção`, `Segurança`, `Assembleia`, `Convivência`) e busca sincronizados na URL (`?categoria=...&q=...`), além de publicação/remoção de avisos no modo Síndico.
- **Reservas de Espaços (`/reservas`)**:
  - Catálogo de áreas comuns (`Salão de Festas`, `Churrasqueira Gourmet`, `Quadra Poliesportiva`, `Espaço Coworking`, `Pet Place`) com capacidade máxima, taxa e regras.
  - Formulário reativo com validação dinâmica de capacidade e **detecção automática de conflitos** (mesmo espaço, data e período).
  - Filtro por espaço e status (`Confirmada` / `Cancelada`) com cancelamento que libera o horário.
- **Portaria & Encomendas (`/encomendas`)**:
  - Registro de entregas recebidas pela portaria com geração automática de **código de retirada de 6 dígitos**.
  - Filtros por status e busca por unidade, morador, rastreio ou código, com confirmação inline de retirada registrando responsável e data/hora.
- **Ocorrências (`/ocorrencias`)**:
  - Abertura de chamados por categoria (`Hidráulica`, `Elétrica`, `Elevador`, `Limpeza`, `Convivência`) e prioridade (`Baixa`, `Média`, `Alta`).
  - Fluxo de atualização de status (`Aberta` → `Em andamento` → `Resolvida`) para o Síndico e comentários de acompanhamento.
- **Assembleia & Enquetes (`/enquetes`)**:
  - Votação digital por unidade com **bloqueio de voto duplicado**, barras percentuais em tempo real e indicador de quórum.
  - Criação de novas enquetes via Reactive Form no modo Síndico.
- **Prestação de Contas (`/financeiro`)**:
  - Transparência mensal com receitas, despesas, saldo do período e inadimplência (%).
  - Gráficos SVG acessíveis (Receitas × Despesas por mês e distribuição de despesas por categoria).
  - Tabela filtrável de lançamentos (mês, tipo e busca) com **exportação para CSV**.
- **Experiência & Acessibilidade**:
  - Alternância de perfil (**Síndico** vs. **Morador — Unidade 402 · Bloco A**) refletindo permissões reais na interface.
  - Tema claro/escuro persistido em `localStorage`, navegação responsiva (sidebar no desktop e drawer no mobile) e botão **Restaurar dados demo**.

## Stack

- **Angular 22** (Standalone Components, Signals, Control Flow `@if`/`@for`, Router lazy loading, Reactive Forms)
- **TypeScript** (strict mode)
- **SCSS** com variáveis CSS para tema claro/escuro
- **Vitest** + Angular TestBed (63 testes unitários e de componentes)
- **angular-eslint** (ESLint + regras de acessibilidade de templates)
- **GitHub Actions** (CI automático em push e PR com Node 22)

## Estrutura de pastas

```text
src/app/
├── core/
│   ├── data/          # Dados iniciais realistas (seed-data.ts)
│   ├── models/        # Interfaces e tipos TypeScript
│   ├── services/      # CondoStoreService (Signals + localStorage), ThemeService, ToastService
│   └── utils/         # Formatadores pt-BR/BRL, gerador de código, CSV e validadores customizados
├── shared/
│   └── components/    # StatusBadge, EmptyState, ToastContainer e gráficos SVG acessíveis
└── features/
    ├── dashboard/     # /painel
    ├── reservations/  # /reservas
    ├── packages/      # /encomendas
    ├── occurrences/   # /ocorrencias
    ├── polls/         # /enquetes
    └── finance/       # /financeiro
```

## Como executar localmente

Pré-requisito: **Node.js 22+** e npm.

```bash
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento (http://localhost:4200)
npm start

# Executar linter (ESLint + acessibilidade)
npm run lint

# Executar suíte de testes unitários e de componentes
npm test

# Gerar build de produção
npm run build
```
