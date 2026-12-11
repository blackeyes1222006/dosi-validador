# Validador de NIF e IBAN (DOSI 2026/2027)

Aplicação web em HTML, CSS e JavaScript que valida NIF e IBAN portugueses (dados fictícios), gera NIF fictícios e guarda as últimas 10 validações. O foco do projeto é o percurso DevOps: pull request, CI, imagem no GHCR e deploy automático em VMs Alpine.

**Grupo:** Maria Clara Costa (27097) · Matilde Carrilho (27105) · André Martins (27090)

## Funcionalidades
- `site/nif.js` — validação (comprimento, prefixo, módulo 11) e gerador de NIF fictícios.
- `site/iban.js` — validação de IBAN `PT` (25 caracteres, módulo 97), gerador e formatação.
- `site/historico.js` — histórico com limite máximo.

## Comandos
    npm run dev      # http://127.0.0.1:8089
    npm run check    # sintaxe de todos os site/*.js
    npm test         # 12 testes automáticos
    npm run build    # gera dist/ e dist/versao.json
    docker compose up --build   # http://127.0.0.1:8081

## Pastas
`site/` aplicação · `tests/` testes · `scripts/` dev, verificação e build · `vm/` atualizador das VMs · `.github/workflows/` CI/CD · `compose.yaml` execução local · `compose.vm.yaml` execução nas VMs.

## Por preencher
Arquitetura, pipeline, contributos individuais, evidências, secção «Integração no servidor do docente» e ELK (ver enunciado, pontos 4 e 5).
