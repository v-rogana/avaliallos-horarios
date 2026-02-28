# AvaliAllos 🩺

Sistema de agendamento para avaliação de competência clínica por roleplay — Associação Allos.

## Visão Geral

O AvaliAllos permite que avaliadores disponibilizem horários e que avaliados agendem suas sessões de avaliação de aptidão clínica de forma simples e organizada.

### Fluxo

1. **Avaliadores** acessam a área restrita (senha compartilhada) e marcam horários de disponibilidade no calendário
2. **Avaliados** visualizam os horários disponíveis em um calendário semanal e agendam preenchendo um formulário
3. **Administração** gerencia os agendamentos, aprova/cancela e exporta relatórios em TXT

### Funcionalidades

- 📅 Calendário semanal interativo
- 🔒 Área do avaliador protegida por senha
- 👥 Suporte a 2 avaliadores simultâneos por horário
- 📋 Formulário de agendamento completo
- ✅ Gerenciamento de status (pendente/aprovado/cancelado)
- 📄 Exportação de agendamentos em TXT
- 🔍 Busca e filtros no painel admin
- 📱 Interface responsiva (mobile/desktop)

## Setup

### Pré-requisitos

- Node.js 18+
- Uma conta no [Supabase](https://supabase.com) (gratuito)

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/avaliallos.git
cd avaliallos
npm install
```

### 2. Configure o Supabase

1. Crie um novo projeto no [Supabase](https://supabase.com)
2. Vá em **SQL Editor** e execute o conteúdo do arquivo `supabase/schema.sql`
3. Vá em **Settings > API** e copie:
   - **Project URL** (ex: `https://abc123.supabase.co`)
   - **anon public key**

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com suas credenciais:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key
```

### 4. Execute o projeto

```bash
npm run dev
```

Acesse `http://localhost:5173`

## Deploy

### Vercel (recomendado)

1. Conecte seu repo do GitHub ao [Vercel](https://vercel.com)
2. Adicione as variáveis de ambiente (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`)
3. Deploy automático!

### Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Adicione as variáveis de ambiente

## Rotas

| Rota | Descrição | Acesso |
|------|-----------|--------|
| `/` | Página inicial | Público |
| `/agendar` | Calendário + formulário de agendamento | Público |
| `/avaliador` | Gerenciamento de disponibilidade | Senha: `allos2025` |
| `/admin` | Painel administrativo | Senha: `allos2025` |

## Stack

- **Frontend**: React 18 + Vite
- **Estilização**: Tailwind CSS
- **Roteamento**: React Router v6
- **Banco de dados**: Supabase (PostgreSQL)
- **Ícones**: Lucide React
- **Datas**: date-fns

## Estrutura

```
avaliallos/
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # Layout com navegação
│   │   ├── PasswordGate.jsx    # Tela de senha
│   │   ├── WeeklyCalendar.jsx  # Calendário semanal
│   │   ├── BookingForm.jsx     # Formulário de agendamento
│   │   └── SlotManager.jsx     # Gerenciador de disponibilidade
│   ├── pages/
│   │   ├── Home.jsx            # Página inicial
│   │   ├── Avaliador.jsx       # Área do avaliador
│   │   ├── Agendar.jsx         # Agendamento público
│   │   └── Admin.jsx           # Painel administrativo
│   ├── lib/
│   │   └── supabase.js         # Cliente Supabase
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── supabase/
│   └── schema.sql              # Schema do banco
└── ...
```

---

Desenvolvido para a Associação Allos.
