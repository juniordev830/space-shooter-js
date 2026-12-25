# Space Shooter — JavaScript + Lua

**Navegação** · [Estado atual](#estado-atual) · [Executar](#executar) · [Versão alternativa em Lua](#versão-alternativa-em-lua) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Protótipo de jogo em navegador usando HTML5 Canvas e JavaScript puro, com uma **segunda versão jogável em Lua/LÖVE2D**.

## Estado atual

O jogo inclui movimento lateral, disparos com intervalo, inimigos, colisões, pontuação, três vidas e reinício após game over. A dificuldade aumenta gradualmente conforme a pontuação.

Em celulares e tablets, mantenha pressionados os botões de movimento e de disparo na tela. O botão Pausa suspende ou retoma a partida. No teclado, pressione P uma vez para alternar a pausa. O botão Reiniciar começa uma nova partida, liberando os controles mantidos na partida anterior. Pressione novamente a tecla ou o botão de direção para voltar a mover. No navegador, trocar de aba pausa a partida e solta os controles pressionados. Ao voltar, use P ou Pausa para continuar. Um aviso textual acessível comunica o estado da partida (em andamento, pausada ou encerrada) sem anunciar cada quadro. A pausa fica indisponível após o fim; Reiniciar permanece disponível. A navegação visual da partida ainda depende do canvas.

## Executar

Abra `index.html` em um navegador moderno. Para desenvolvimento, também é possível usar um servidor HTTP local:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Acesse `http://localhost:8000`.

> **Acesso pela internet:** o comando acima disponibiliza o jogo apenas na sua máquina (interface de loopback); ele não publica o projeto na internet. Para acesso público, é necessário hospedá-lo em um serviço de páginas estáticas, como GitHub Pages, e configurar a publicação.

## Versão alternativa em Lua

Uma versão desktop feita com **Lua e LÖVE2D** está disponível em [`love2d/`](love2d/README.md). Mantém movimentação, tiros, pontuação e vidas, com lógica independente da interface e testes automatizados em Lua:

```bash
love love2d
lua5.4 love2d/test_engine.lua
```

A primeira linha exige LÖVE2D 11.x. A segunda exige Lua 5.4 e pode ser executada sem ambiente gráfico. O jogo do navegador não depende de Lua.

## Arquivos

- `index.html`: estrutura da página e canvas.
- `game.js`: lógica do jogo, controles, atualização e renderização.
- `game.test.js`: testes automatizados da lógica usando o test runner nativo do Node.js.

<!-- mapa-arquitetura: referencia-2026-12-17 -->
## Mapa de arquitetura

```mermaid
flowchart TD
  subgraph MAPA["Fluxo do projeto"]
    subgraph navegador["Versão web"]
      Pagina("Canvas, botões e status<br/>index.html")
      Js("Controles, reinício e renderização<br/>game.js")
      EngineJs("Simulação JavaScript<br/>GameEngine em game.js")
    end
    subgraph desktop["Versão LÖVE2D"]
      LuaUI("Entrada e desenho<br/>love2d/main.lua")
      LuaEngine("Simulação Lua<br/>love2d/engine.lua")
      Arquivo("Recorde local<br/>recorde.txt via LÖVE2D")
    end
    Pagina -->|carrega| Js
    Js -->|atualiza a simulação e lê o estado| EngineJs
    LuaUI -->|envia ações e lê o estado| LuaEngine
    LuaUI -->|lê e grava o recorde| Arquivo
  end
  class Pagina,Js,LuaUI front
  class EngineJs,LuaEngine model
  class Arquivo side
  classDef front fill:#dceafb,stroke:#456d91,color:#122337
  classDef model fill:#dfefe5,stroke:#41715a,color:#153224
  classDef side fill:#f5e9d4,stroke:#80663d,color:#332710
  style MAPA fill:#e4e8fb,stroke:#9b8cba,color:#232642
  style navegador fill:#eef3ff,stroke:#8b80ad,color:#222440
  style desktop fill:#e9f4ef,stroke:#8b80ad,color:#222440
```

A versão web usa [HTML](index.html) e [JavaScript](game.js). A versão desktop usa [a entrada LÖVE2D](love2d/main.lua) e [um motor Lua próprio](love2d/engine.lua). As versões não compartilham código nem recordes. Os testes de lógica rodam em [Node.js](game.test.js) e [Lua](love2d/test_engine.lua), separadamente.

## Tecnologias

- HTML5 Canvas
- JavaScript
- APIs do navegador
- Lua 5.4 e LÖVE2D (variante desktop)

## Próximas melhorias

- Aprofundar a separação de controles, renderização e motor.
- Ampliar os testes da lógica independente do canvas.
- Melhorar a acessibilidade e adicionar feedback sonoro opcional.

## Testes

Com Node.js 20 ou superior, execute:

```bash
node --test game.test.js
```

Projeto experimental em evolução. Não há dependências externas para executar a versão web. Não há licença explícita para redistribuição comercial neste repositório; consulte o proprietário antes de distribuir. O funcionamento gráfico no LÖVE2D e a acessibilidade integral do canvas ainda precisam de validação.

## Validação e manutenção

Consulte o [guia técnico de validação](docs/GUIA_DE_VALIDACAO.md) antes de alterar o código: ele reúne os comandos, casos de regressão e limites atuais do projeto.

## Código e roteiro de estudo

Como manteria as regras de pontuação das duas versões sincronizadas? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
