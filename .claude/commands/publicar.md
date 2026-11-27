---
description: Publica as mudanças no ar (usemoema.com.br). Envia e acompanha até entrar no ar, sem revisão. Também desfaz a última publicação.
---

Você vai publicar no ar o trabalho feito nesta pasta. Fale em português simples e curto. Quem pede é o dono do projeto: **o pedido dele já é o OK**, não pare para pedir confirmação. Pedido (pode vir vazio): $ARGUMENTS

Se o pedido for desfazer ("desfaz", "volta a anterior"), vá direto para "Desfazer".

## Passo 1. Ver o que mudou

```
git status --short
```

- Se não há nada mudado nem commit por enviar, avise e pare.
- **Ninguém revisa nem barra a publicação.** `npm run build` e testes são opcionais: rode só se o dono pedir; o resultado é aviso, nunca impedimento.
- Mudança relevante: atualize `CLAUDE.md` na mesma entrega.
- Nunca envie `.env.local` nem planilhas de leads (`exports/`): já estão fora pelo `.gitignore`, não force.

## Passo 2. Salvar e enviar

```
git add -A
git commit -m "<uma linha curta dizendo o que mudou>"
git pull --rebase -q origin master
git push origin HEAD:master
```

## Passo 3. Acompanhar até entrar no ar

O envio para a `master` dispara a publicação automática. Ela não confere nada, só publica.

```
sleep 5; ID=$(gh run list --workflow publicar.yml --branch master --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$ID" --exit-status
```

- Verde: a publicação foi pedida; o site é montado e entra no ar em 1 a 2 minutos. Espere e abra: `open https://usemoema.com.br`.
- Se depois de 3 minutos a mudança não apareceu, o mais provável é erro de montagem do site (o site antigo continua no ar, nada quebra). Rode `npm run build` aqui, corrija o erro que aparecer e publique de novo.
- Vermelho: a publicação não foi pedida (não é reprovação). Tente uma vez `gh run rerun "$ID"`; se continuar, veja `gh run view "$ID" --log-failed | tail -30`.

## Passo 4. Relatório (no máximo 4 linhas)

Link no ar, o que entrou em uma frase, e o que ficou pendente.

## Desfazer

```
git pull -q origin master
git log --oneline -5
git revert --no-edit HEAD
git push origin HEAD:master
```

Depois acompanhe a publicação (passo 3) e avise o que voltou. Para desfazer algo mais antigo, mostre as 5 últimas mudanças e pergunte qual.

Não use `vercel` no terminal: a publicação sai sozinha a cada envio para a `master`.
