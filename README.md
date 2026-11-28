# Leroy Guide

Assistente de loja com IA, acessado por QR Code nos corredores da Leroy Merlin.

**Deploy:** https://leroy-guide-cyy6.vercel.app

Projeto acadêmico — Challenge Leroy Merlin · FIAP · Engenharia de Software · 2026.
Integrantes: Matheus Augusto Xavier · Mateus Macedo · Gustavo Cavalcanti.

---

## O problema

O cliente entra numa loja de ~10.000 m² sabendo *o que quer fazer*, mas não *o que precisa comprar*.
As dores levantadas no kickoff:

1. **Assimetria de informação** — o cliente não sabe o que procurar; o conhecimento técnico está com o vendedor.
2. **Problema do "último metro"** — achar o produto exato num layout com dezenas de corredores.
3. **Inércia do suporte** — linguagem técnica que o cliente não entende e pico de clientes maior que o de vendedores.

## A solução

Um QR Code em cada corredor abre o Leroy Guide no navegador (sem app). O link do QR já carrega
o corredor onde o cliente está (`?c=04`), então o assistente sabe de onde ele parte.

| Funcionalidade | O que resolve |
|---|---|
| **Busca em linguagem do cliente** — sem acento, com sinônimos ("privada" → vaso sanitário, "cola de cano" → adesivo PVC) e tolerância a erro de digitação ("furadera") | Cliente não conhece o termo técnico |
| **Corredor + prateleira + estoque** em cada produto | Último metro |
| **Mapa da loja com rota** a partir do corredor do QR Code | Último metro |
| **Calculadora de projetos** (pintura, piso laminado, porcelanato): o cliente informa os m² e recebe a lista com quantidades, perdas e total | Não sabe *o que* nem *quanto* comprar |
| **Base técnica** (broca, bitola de fio, AC-I/II/III, selador, chuveiro, veda rosca…) com produtos recomendados | Assimetria de informação |
| **Lista de compras** salva no celular, ordenada pela rota dos corredores, com "peguei", total e compartilhamento por WhatsApp | Tempo perdido na loja |
| **Chamar atendente** com senha e corredor | Atendimento humano para o que for complexo |
| **Entrada por voz** (quando o navegador suporta) | Acessibilidade e praticidade |
| **Coleta de dados + Painel do gestor**: acessos por QR, buscas, buscas sem resultado, corredores com mais interesse, avaliações; exporta CSV | Dados para a loja ajustar mix, sinalização e escala de atendentes |

## Fluxo para testar

1. Abra o deploy (de preferência no celular ou com o DevTools em modo mobile).
2. Para simular o QR de um corredor, use `?c=04`, `?c=09` ou `?c=14` na URL.
3. **Assistente**: digite "onde fica a argamassa ac3", "privada", "qual broca para concreto?" ou "quanta tinta para 30 m2".
4. **Calcular projeto** → Pintura → 31 m² → Parede nova → **Adicionar tudo à lista**.
5. **Lista** → marque itens, ajuste quantidades → **Rota na loja** → **Finalizar** (avaliação).
6. Na tela inicial, **Área do gestor** mostra os dados coletados (há um botão para carregar dados de exemplo).

## Estrutura

```
index.html        estrutura das telas (início, assistente, busca, mapa, lista, painel)
css/style.css     estilos (mobile first, moldura de celular no desktop)
js/data.js        catálogo (64 produtos), corredores, sinônimos, base técnica, projetos
js/engine.js      busca, interpretação de intenção, calculadora, lista e coleta de dados
js/app.js         interface e navegação
```

## Stack

HTML + CSS + JavaScript puro, sem build e sem dependências (só as fontes vêm do Google Fonts).
Persistência com `localStorage`. Entrada por voz com a Web Speech API. Deploy estático na Vercel.

> **Sobre a IA no MVP:** a interpretação das mensagens é feita localmente por um motor de regras
> (normalização, sinônimos, pontuação por relevância e distância de edição). O catálogo é uma amostra
> de 64 produtos de uma loja fictícia. Próximos passos: busca semântica com embeddings sobre o catálogo
> real, LLM para respostas técnicas, integração com o estoque em tempo real e identificação de produto
> por foto (visão computacional).

> **Pasta `leroy-guide-repo/`:** é uma cópia idêntica do site. Ela existe porque os projetos
> `leroy-guide-cyy6` e `leroy-guide-mvp` na Vercel usam essa pasta como *Root Directory*.
> Para eliminar a cópia, mude o Root Directory desses projetos para a raiz e apague a pasta.

## Rodando localmente

```bash
git clone https://github.com/Gustavo520-dev/leroy-guide
cd leroy-guide
python3 -m http.server 8000
```

Abra http://localhost:8000.
