# Encurtador de URL

Encurtador de links feito com Node.js puro, sem dependências.

## Como rodar

Requer Node.js 18 ou superior.

```bash
node server.js
```

Abra http://localhost:3000

## API

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/shorten` | Recebe `{"url": "https://..."}` e devolve `{"code": "..."}` |
| GET | `/:code` | Redireciona para a URL original |

## Observações

Os links são salvos em `links.json`. Para uso em produção, o ideal é trocar por um banco de dados e adicionar limite de requisições.

## Demonstração

A pasta `docs/` tem uma versão que roda no GitHub Pages, sem servidor. Ela usa `localStorage`, então os links funcionam só no navegador em que foram criados. A versão completa é a `server.js`.
