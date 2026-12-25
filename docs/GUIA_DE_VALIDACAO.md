# Verificação e evolução — Space Shooter JS

## Escopo confirmado

Jogo em HTML5 Canvas, com movimento, tiros, colisões e pontuação.

## Localização do código

`index.html`, `game.js`, `game.test.js`.

## Verificar localmente

Abrir `index.html` no navegador ou iniciar `python -m http.server 8000 --bind 127.0.0.1`; executar `node --test game.test.js`. Para a variante desktop, execute `lua5.4 love2d/test_engine.lua` a partir da raiz.

Use dados fictícios e registre no PR o comando, ambiente e resultado observado. Para projetos sem runtime instalado, marque a verificação como pendente em vez de afirmar que passou.

## Casos de regressão a cobrir

Além dos testes automatizados, confira o reinício com direção por teclado e ponteiro ativos: a partida deve recomeçar sem herdar entradas, inclusive eventos de repetição da tecla. Solte e pressione novamente para mover. Confira toque, foco e mudança de aba no navegador.

## Limitações e próximo incremento

Implementar testes determinísticos de sequência de frames e manter controles por toque acessíveis.

## Critérios de revisão

- [ ] O comportamento alterado está descrito com exemplo reproduzível.
- [ ] Há teste ou procedimento de validação compatível com o código real.
- [ ] Nenhuma chave, dado pessoal ou arquivo gerado foi incluído sem necessidade.
- [ ] A documentação distingue o implementado do planejado.
