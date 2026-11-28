# Engenharia reversa e estudo — Space Shooter — JavaScript + Lua

## Objetivo e fluxo

Jogo de nave com implementações de navegador e LÖVE2D. Em game.js, GameEngine concentra o estado, drawGame renderiza e startBrowserGame liga entrada e ciclo. love2d/ possui uma implementação separada.

**Tecnologias identificadas** · Lua, JavaScript, Node.js.

**Revisão de referência** · `ba3ef6d4db60`.

## Mapa do código

| Caminho | Papel de leitura | Símbolos selecionados |
| --- | --- | --- |
| [game.js](../game.js) | Implementação | `Player`, `GameEngine`, `intersects`, `drawGame`, `attachPointerControl`, `startBrowserGame`, `syncPauseButton`, `togglePause`, `resetGame` |
| [love2d/engine.lua](../love2d/engine.lua) | Implementação | `Engine.new`, `Engine` |
| [love2d/main.lua](../love2d/main.lua) | Ponto de leitura para entrada ou composição | `love.load`, `love.update`, `love.keypressed`, `love.draw` |
| [index.html](../index.html) | Marcação ou estilos da interface | — |

## Configuração e referências

Referências existentes: [docs/GUIA_DE_VALIDACAO.md](GUIA_DE_VALIDACAO.md), [love2d/README.md](../love2d/README.md).

## Roteiro de estudo e desenvolvimento

1. Comece pelo fluxo descrito acima e localize seus pontos de entrada no mapa. Acompanhe uma entrada válida até a transformação ou a resposta.
2. Abra um teste relacionado ao fluxo e descreva qual regra ele protege. Compare o tratamento esperado para entradas válidas, inválidas e nos limites.
3. Ao adicionar uma regra, determine qual módulo controla o dado e cubra o caso nesse nível. Em seguida, confira o efeito no comando, na API ou na interface de entrada.

**Pergunta de entrevista**

Como manteria as regras de pontuação das duas versões sincronizadas?

## Testes versionados

Arquivos para começar a leitura dos cenários de teste: [game.test.js](../game.test.js), [love2d/test_engine.lua](../love2d/test_engine.lua).

Os comandos e versões de runtime usados no CI ficam em [.github/workflows/ci.yml](../.github/workflows/ci.yml), [.github/workflows/lua-love2d.yml](../.github/workflows/lua-love2d.yml).

[Voltar ao README](../README.md).
