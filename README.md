# Validador de NIF, IBAN e NIB (DOSI 2026/2027)

Aplicação web em HTML, CSS e JavaScript que valida NIF, IBAN e NIB portugueses (dados fictícios), gera NIF, IBAN e NIB fictícios e guarda as últimas 10 validações. O foco do projeto é o percurso DevOps: pull request, CI, imagem no GHCR e deploy automático em VMs Alpine.

**Grupo:** Maria Clara Costa (27097) · Matilde Carrilho (27105) · André Martins (27090)

## Funcionalidades
- `site/nif.js` — validação (comprimento, prefixo, módulo 11) e gerador de NIF fictícios.
- `site/nib.js` — validação de NIB (21 dígitos, módulo 97) e gerador de NIB fictícios.
- `site/iban.js` — validação de IBAN `PT` (25 caracteres, módulo 97), gerador e formatação.
- `site/historico.js` — histórico com limite máximo.

## Comandos
    npm run dev      # http://127.0.0.1:8089
    npm run check    # sintaxe de todos os site/*.js
    npm test         # testes automáticos (ver o total na saída do comando)
    npm run build    # gera dist/ e dist/versao.json
    docker compose up --build   # http://127.0.0.1:8081

## Pastas
`site/` aplicação · `tests/` testes · `scripts/` dev, verificação e build · `vm/` atualizador das VMs · `.github/workflows/` CI/CD · `compose.yaml` execução local · `compose.vm.yaml` execução nas VMs.

## Arquitetura
    Pull request (CI: sintaxe, testes, build)
            |
            v
          main  --(push)-->  GitHub Actions
                                   |
                                   v
                        Construção multi-arquitetura
                          (linux/amd64, linux/arm64)
                                   |
                                   v
                     GHCR  ghcr.io/blackeyes1222006/dosi-validador
                                   |
                -----------------------------------------
                |                  |                      |
             VM01 (Maria)      VM02 (Matilde)        VM03 (André)
          cron -> atualizar.sh -> docker compose -> NGINX :porta

Cada VM corre `vm/atualizar.sh` em cada minuto (`crontab`), que descarrega a imagem `main` do GHCR, compara-a com a que está em serviço e só recria o contentor quando há uma versão nova. O NGINX serve os ficheiros estáticos e expõe `/versao.json` com o commit em serviço.

## Pipeline
Workflow: `.github/workflows/ci-cd.yml`.

| Job | Quando corre | O que faz |
| --- | --- | --- |
| `validar` | Em cada pull request e em cada push | Verifica a sintaxe, corre os testes automáticos e constrói a aplicação. |
| `publicar-imagem` | Só em push para `main`, depois de `validar` passar | Constrói a imagem para `linux/amd64` e `linux/arm64` e publica-a no GHCR, com as etiquetas `main` e `sha-<commit>`. |

A imagem fica em `ghcr.io/blackeyes1222006/dosi-validador`, pública, identificada pelo SHA completo do commit e pelo digest apresentado no resumo de cada execução do Actions.

## VMs e deploy contínuo

| VM | Aluno responsável | IP (bridge) |
| --- | --- | --- |
| VM01 | Maria Clara Costa | `192.168.56.10` |
| VM02 | Matilde Carrilho | `192.168.1.86` |
| VM03 | André Martins | `192.168.1.111` |

A porta usada dentro de cada VM é sempre `8088` (fixa em `vm/atualizar.sh` e em `compose.vm.yaml`). Se alguma captura mostrar outra porta no browser do computador (por exemplo `:3000`), é um reencaminhamento de porta da própria VirtualBox para essa VM, e não uma configuração da aplicação.

Em cada VM:

    git clone https://github.com/blackeyes1222006/dosi-validador.git
    cd dosi-validador
    sh vm/configurar.sh ghcr.io/blackeyes1222006/dosi-validador
    sh /opt/dosi08/atualizar.sh        # só na preparação inicial
    curl -fsS http://127.0.0.1:PORTA/versao.json
    crontab -l

## Contributos individuais

| Aluno | Contributo | Evidência | Pull request |
| --- | --- | --- | --- |
| Maria Clara Costa | Preparação da VM01, aplicação e testes locais, configuração do `crontab` | `Capturas Maria/` | https://github.com/blackeyes1222006/dosi-validador/pull/1 |
| Matilde Carrilho | Preparação da VM02, pull request e correção do erro no controlo do NIB | `Captura de ecrã 2026-12-11 *.png`, execução "Ensaio erro no controlo no NIB (#5)" | https://github.com/blackeyes1222006/dosi-validador/pull/3 |
| André Martins | Preparação da VM03, experiência da VM desligada e experiência de falha de saúde | `Evendicias de André Martins.pdf` | https://github.com/blackeyes1222006/dosi-validador/pull/4 |


## Evidências

| Experiência | Commit / imagem | Resultado observado |
| --- | --- | --- |
| a) Teste que falha | PR "Teste erro no controlo no NIB" (`tests/nib.test.mjs`): CI falhou com 2 testes reprovados (dígito de controlo do NIB e NIB → IBAN). Corrigido e integrado como commit `453f70d8b88436fbdc9c8c93f9406fce04b55f9c`, imagem `sha256:176a36d80179b0477cfacc062958d5a935a685a2b6e1e5d809c3682d56e25c65`. | VM03 (`192.168.1.111`) e VM02 (`192.168.1.86`) confirmaram o mesmo commit em `versao.json`, com `docker images --digests` a mostrar a mesma imagem na VM03. |
| b) VM desligada | Integração com o commit `5fe442ddb381f6dfe1440ce1bbd7d05e6335a631`, imagem `sha256:aa254a357347022aa3e6f069dba69e21c268fad457c007b303570b8b81685072`. | Com a VM03 desligada, a VM02 atualizou para o novo commit; ao ligar de novo, a VM03 alcançou automaticamente o mesmo commit (`5fe442d…`), sem comando manual. |
| c) Falha de saúde | PR "Experiência c: imagem que falha a verificação de saúde": alteração a `nginx.conf` para devolver `500` em `/versao.json` (commit `cf5c034`). Pipeline publicou com sucesso. | Na VM03, o deploy falhou na verificação (`FALHA NO DEPLOY: a versão nova falhou na verificação`, commit `0b215af1bd7ac2c9b772e7d7e289afafe120d6c1`). Para reverter, foi retirado o erro e feito outro PR (Revert "Experiência c: imagem que falha a verificação de saúde" , commit `f8db8f4277cea2f66ad3b6b658d1d9f3a42389ca` 

Capturas associadas: pasta `evidencias/Capturas Maria`, imagens `Captura de ecrã 2026-12-11 *.png`, `Commit do exercicio A*.png`, `Exercicio A, erro simulado corrigido.png`, `Site versao 2 do exercicio A.png`, `Teste de erro (exercicio A)*.png`, pasta `VM do andre depois que fiz os passos do teste A/`, `VM do andre do commit e do sha no exercicio da vm desligada.png`, `commit do exercicio de desligar a VM.png`, `versao 3 do exercicio da VM*.png`, `Evendicias de André Martins.pdf`.

## Integração no servidor do docente
O docente só precisa de uma VM ou servidor Linux com Docker. Os passos abaixo não exigem
guardar nenhuma credencial própria, porque a imagem é pública. A pasta, a porta e o
intervalo são fixos nos scripts (`/opt/dosi08`, `8088` e um minuto); não são parâmetros do
comando.

**1. Preparar Linux e Docker**

    sed -i '/\/community/s/^#//' /etc/apk/repositories    # só em Alpine
    apk update && apk add docker docker-cli-compose curl git util-linux
    rc-update add docker default && rc-service docker start
    docker version

*Esperado:* `docker version` mostra `Client` e `Server`. Em Linux que não seja Alpine (por
exemplo Ubuntu/Debian), instalem o Docker Engine e o plugin Compose pelo processo habitual
dessa distribuição; os passos seguintes são iguais.

**2. Obter o projeto**

    git clone https://github.com/blackeyes1222006/dosi-validador.git
    cd dosi-validador

*Esperado:* a pasta contém `vm/configurar.sh`, `vm/atualizar.sh` e `compose.vm.yaml`.

**3. Configurar a imagem**

    sh vm/configurar.sh ghcr.io/blackeyes1222006/dosi-validador

*Esperado:* a mensagem `CD configurado. A VM procura uma nova imagem em cada minuto.` O
script copia `compose.vm.yaml` e `atualizar.sh` para `/opt/dosi08`, grava o nome da imagem
em `/opt/dosi08/imagem` e agenda `/opt/dosi08/atualizar.sh` no `crontab` a cada minuto. Se já
houver um portal publicado nessa pasta, a configuração reaplica-o sem interromper o
serviço, mantendo a imagem que está a correr.

**4. Acesso ao registo**

Não é necessário: o pacote `dosi-validador` está público no GHCR. Se algum dia passar a
privado, o docente teria de autenticar-se com `docker login ghcr.io` e um token pessoal com
a permissão `read:packages`, e teria de ter acesso concedido ao pacote.

**5. Primeira publicação e agendamento**

    sh /opt/dosi08/atualizar.sh

*Esperado:* a mensagem `DEPLOY CONCLUÍDO: HTTP confirmado para o commit <SHA>.` O
agendamento já fica ativo a partir do passo 3; para confirmar:

    crontab -l
    rc-service crond status

*Esperado:* a linha `* * * * * /bin/sh /opt/dosi08/atualizar.sh >> /var/log/dosi08.log 2>&1`
e `crond` em execução (`started`/`running`).

**6. Verificação do SHA, atualização e recuperação**

    curl -fsS http://127.0.0.1:8088/versao.json

*Esperado:* um JSON com o commit de `main`, igual ao SHA mais recente em
`git rev-parse main` no repositório. Depois de qualquer integração nova em `main`, a VM
atualiza-se sozinha; não é preciso correr `atualizar.sh` outra vez. Para acompanhar:

    tail -f /var/log/dosi08.log

*Esperado:* `SEM ALTERAÇÕES` quando o commit não mudou, ou `INÍCIO DO DEPLOY` seguido de
`DEPLOY CONCLUÍDO` quando há uma versão nova. Se a imagem nova falhar na verificação HTTP, o
atualizador regista `FALHA NO DEPLOY` e tenta sozinho repor a imagem anterior, registando
`RECUPERAÇÃO CONCLUÍDA` ou `ERRO NA RECUPERAÇÃO`.


**7. Fixar uma versão**

O atualizador automático segue sempre a etiqueta :main. Para "congelar" a aplicação numa versão específica (por exemplo, para uma apresentação, impedindo que um novo commit na main altere o que está no ecrã), basta parar o atualizador e forçar o Docker Compose a usar a etiqueta SHA desse commit.

Parar o atualizador automático:
```
crontab -l | grep -v /opt/dosi08/atualizar.sh | crontab -
```

Arrancar manualmente a versão fixa (substituir <SHA-COMPLETO> pelo SHA do commit desejado):
```
IMAGEM_PORTAL="ghcr.io/blackeyes1222006/dosi-validador:sha-<SHA-COMPLETO>" docker compose -p dosi08 -f /opt/dosi08/compose.vm.yaml up -d --force-recreate --pull always
```

Esperado: O contentor é recriado com a versão fixa. A verificação  `curl -fsS http://127.0.0.1:8088/versao.json` deve devolver exatamente o SHA fixado.

Para voltar a seguir a versão mais recente da main (descongelar):
```
sh vm/configurar.sh ghcr.io/blackeyes1222006/dosi-validador
sh /opt/dosi08/atualizar.sh
```

**8. Parar ou remover a instância**

    crontab -l | grep -v /opt/dosi08/atualizar.sh | crontab -
    docker compose -p dosi08 -f /opt/dosi08/compose.vm.yaml down

*Esperado:* `crontab -l` deixa de mostrar a linha do atualizador e `docker ps` deixa de
mostrar o contentor `dosi08-portal-1`. Para remover por completo, apagar também a pasta:

    rm -rf /opt/dosi08


### SHAs dos clones locais no VS Code (main)
No final do projeto (antes do PR do README), após o `git pull origin main`, os três clones locais confirmaram o mesmo SHA:
- Maria Clara Costa (`Portátil Maria`): `git rev-parse HEAD` → `f8db8f4277cea2f66ad3b6b658d1d9f3a42389ca`
- Matilde Carrilho (`Portátil Matilde`): `git rev-parse HEAD` → `f8db8f4277cea2f66ad3b6b658d1d9f3a42389ca`
- André Martins (`Portátil André`): `git rev-parse HEAD` → `f8db8f4277cea2f66ad3b6b658d1d9f3a42389ca`

