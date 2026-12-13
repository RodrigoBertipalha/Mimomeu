# Mimo Meu

App para criar e compartilhar listas de presentes e confraternizações em forma de convite.
Convidados reservam itens por um link público, sem login. No ar em https://mimomeu.vercel.app.

React, TypeScript, Vite, Tailwind e Supabase (Auth e Postgres), com deploy na Vercel.

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # preencha com a URL e a Publishable key do Supabase
npm run dev                  # http://localhost:5173
```

Detalhes de configuração em [docs/ambiente.md](docs/ambiente.md).

## Documentação

O índice está em [docs/README.md](docs/README.md), e o que falta fazer em
[docs/proximos-passos.md](docs/proximos-passos.md).
