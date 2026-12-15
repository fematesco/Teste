# Ilha GT • Ilha do Governador

Jogo de direção em mundo aberto (Three.js) pela Ilha do Governador, Rio de Janeiro, com ruas e prédios do OpenStreetMap. Abra `index.html` no navegador.

## Novidades desta versão
- **Aeroporto do Galeão**: pistas 10/28 e 15/33 pintadas no terreno e no mapa; aviões pousando e decolando com luzes de navegação, estroboscópicas, trem de pouso e ronco de turbina.
- **Barca do Cocotá**: barca que atraca no píer da estação e faz a travessia rumo à Praça XV (rota tracejada no mapa).
- **Orla viva**: barcos de pesca coloridos ancorados nas praias da ilha; quiosques (açaí, água de coco, peixe frito, mate e biscoito) e guarda-sóis em todas as praias, não só na Bica; coqueiros do lado do mar.
- **Pontos de ônibus** com abrigo, banco e placa nas avenidas.
- **Fichas dos bairros**: ao entrar em cada um dos 14 bairros e ao passar por pontos de interesse, aparece um cartão com informações sobre o lugar.

## Versão 3
- **Construções com cara de subúrbio carioca**: janelas com grade, venezianas e basculantes; muros com portão na frente das casas; lajes com caixa d'água azul e antenas; casas de tijolo aparente nos morros, com ferros de espera na laje; varandas com gradil; lojas com porta de aço e nomes de comércio de bairro.
- **Carros**: carrocerias mais arredondadas, rodas com calota, placa Mercosul na frente, maçanetas e táxis amarelos com faixa azul no trânsito.
- **Som**: motor passa por filtro que abre com o giro e o acelerador; ruídos de pneu, buraco e derrapagem bem mais baixos; volume geral menor e botão SOM/MUDO (tecla N).

## Versão 4: favelas
- **Morro do Dendê, Guarabu, Parque Royal e Vila Joaniza** aparecem como comunidades: casas mais densas e coladas umas nas outras ao longo dos becos, de tijolo aparente ou reboco pintado em cores fortes, com puxadinhos, lajes com caixa d'água, ferros de espera, antenas, varais e escadas externas. O chão entre as casas é cimentado e quase não há coqueiros.
- Ao entrar em uma comunidade aparece um cartão com informações, e o nome dela vai para o topo da tela. No mapa, as áreas ficam marcadas em tom de tijolo.
- As áreas são aproximadas: o mapa do OpenStreetMap usado no jogo não traz os limites das favelas, então foram desenhadas a partir do relevo e do traçado das ruas.

## Versão 5: ruas, batidas, bairros e alcance
- **Ruas menos quadradas**: cantos de calçada arredondados nos cruzamentos e trechos em curva suavizados (antes eram quinas retas).
- **Trânsito mais natural**: os carros fazem a curva em arco pelos cruzamentos, freiam antes de virar conforme a fechada da curva e inclinam a carroceria.
- **Batidas com arrasto e dano**: ao bater no muro o carro raspa e escorrega ao longo dele, com faíscas e barulho de lataria; contra outros carros o impacto empurra e gira o outro veículo de acordo com o peso (ônibus quase não se mexe). A lataria amassa no ponto da batida, a barra LATARIA mostra o estado, e o carro avariado perde força, puxa para um lado e solta fumaça. Abrir a garagem (G) conserta. Derrapagens deixam marcas de pneu no asfalto.
- **Bairros com mais identidade**: Jardim Guanabara com muros altos, cerca elétrica e piscinas; Bancários com prédios de conjunto iguais e caixa de escada; Cocotá e Cacuia com mais comércio e bancas de jornal; amendoeiras nas ruas residenciais.
- **Lojas e mercados**: toldos listrados inclinados, placas de bandeira (farmácia, padaria, bar, lanches), caixotes na calçada e supermercados de bairro (nomes fictícios) com letreiro, fachada de vidro e marquise.
- **Curvas do trânsito (revisão)**: cada carro tem direção própria e segue um ponto da faixa à frente, com raio mínimo de giro (4,6 m nos carros, 7,5 m nos ônibus) e volante que gira aos poucos; já escolhe a rua seguinte antes de chegar à esquina, então abre e fecha a curva como um motorista.
- **Entradas de rua**: nas junções em T a avenida mantém a linha amarela contínua e a linha de bordo passa tracejada pela boca da rua lateral; a rua que entra ganha faixa de pedestres e linha de parada; nos cruzamentos as linhas de bordo contornam a esquina em curva; cantos de calçada com raio maior nas avenidas.
- **Jardim Guanabara com casas e prédios alternados**: ruas internas de casas térreas e sobrados (telhado de barro ou laje, muro alto, cerca elétrica e piscina), entremeadas por grupos de prédios de 4 a 8 andares; na orla da Bica e nas avenidas, prédios de 6 a 11 andares com pilotis, varandas de vidro e cobertura com pérgola. A versão distante segue a mesma distribuição.
- **Hodômetro** no painel de velocidade (também no celular): quilometragem total do carro, guardada no navegador entre uma sessão e outra, e um contador de trecho que zera ao tocar nele. Agora conta também a distância percorrida raspando em muros.
- **Alcance de visão maior com desempenho melhor**: neblina recuada (vê-se quase o dobro da distância), prédios distantes em versão simplificada num único desenho, chão distante, quarteirões carregados aos poucos em vez de todos de uma vez, redesenho do chão agrupado (engasgo máximo bem menor) e resolução que se ajusta sozinha quando o quadro fica pesado.

Controles: WASD/setas, C câmera, M mapa, G garagem, P pausa, R reposiciona, N liga/desliga o som.
