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

## Versão 6: Doce Ilha (mundo aberto a pé)
- **Sair do carro e andar pela Ilha** (F): o personagem anda e corre (Shift; no celular, segure ANDAR), sobe na calçada, atravessa a grama e corta caminho por praças e terrenos. Prédios e o mar bloqueiam a passagem; o carro fica estacionado onde você deixou.
- **“Com licença, me empresta?”**: não existe carro roubado. Perto de um carro parado, F pede emprestado; o motorista responde, entrega a chave e segue a pé. Quem levou um banho, viatura da fiscalização ou motorista assustado com a sua BRONCA pode dizer não.
- **Armas de água** (segure Espaço ou Q, botão ÁGUA): mira assistida no alvo mais alinhado à frente. Veja a Versão 7.
- **Tráfico de doces**: bala, brigadeiro, paçoca, cocada, pé-de-moleque e maria-mole. Compre com a Tia das Balas e a Dona Clacluda, venda para fregueses na rua (marcador rosa sobre a cabeça) e em eventos. A carteira mostra dinheiro, doces, ENERGIA e BRONCA.
- **BRONCA e Fiscais da Glicose**: esguichos e atropelos aumentam a BRONCA; a partir de 2 pontos aparecem viaturas que perseguem pelas ruas e esguicham água de volta pelo canhão do teto (cada gota tira energia e molha a tela). Se pegarem você parado, levam parte dos doces e aplicam multa; ficando longe, a bronca baixa. Energia zerada, você desmaia e acorda ao lado da Tia das Balas.
- **História em 8 encomendas** contra o Barão do Adoçante (vilão fictício), passando pela Praia da Bica, barcas do Cocotá, Freguesia, Cacuia, Praia da Bandeira, Pitangueiras, Estádio Luso-Brasileiro, Estrada do Galeão, Praia da Ribeira, Dendê, Galeão e Praça do Avião, com Tia das Balas, Dona Clacluda, Fábio Júnior e Seu Manel da Barca. O progresso fica salvo no navegador.
- **Eventos pela Ilha** a cada minuto ou dois: barca chegando no Cocotá, festa junina, jogo no Luso-Brasileiro, sol forte na praia (venda de doces), blitz da Glicose (R$ 40 por viatura melada) e caminhão de doces tombado (recolha os doces espalhados). Coluna de luz no destino e marcadores no minimapa e no mapa.
- **Mais carros, cada um com desempenho próprio**: Perua do Doce, Cabrita 2.0 (picape turbodiesel), Besouro 1300, Trovão V8, Baú da Paçoca (caminhão-baú) e a Viatura da Glicose, além dos anteriores. Potência, peso, aderência, esterço, suspensão e som de motor variam; no trânsito cada modelo tem velocidade de cruzeiro e arrancada próprias. A garagem agora percorre 12 modelos (inclusive táxi e ônibus).
- **Trânsito com objetivo**: cada carro sai com um destino (uma casa, um ponto conhecido ou um passeio), escolhe as ruas na direção dele, encosta no meio-fio para estacionar por alguns segundos e depois segue para outro lugar. Em ruas sem saída fazem o retorno. Carros e pedestres só aparecem e somem fora do campo de visão ou além da neblina, nunca na sua frente. Dão passagem para a viatura e param para quem atravessa na frente.
- **Mundo aberto de carro também**: o muro invisível da beira da pista saiu; dá para cortar pela grama (com menos aderência). As batidas agora são contra os prédios de verdade, com o mesmo arrasto e dano.

Personagens inspirados em figuras populares da Ilha são homenagens fictícias e carinhosas: falas, papéis e situações do jogo são inventados e nenhum deles pode ser atingido pela água.

## Versão 7: armas de água

O lançador de tortas virou um arsenal de verão:

- **Pistola d'água** (1): jato fino e contínuo, gasta pouco. Uma pessoa encharcada escorrega e cai, levanta pingando e com a camisa molhada.
- **Super Jato** (2): mangueira de pressão, alcance maior e muito mais água. Dá para parar um carro: o para-brisa fica embaçado, o motorista freia e buzina.
- **Balão d'água** (3): arremesso em arco que estoura numa área e molha todo mundo em volta.
- **Tanque**: barra ÁGUA na carteira. Recarrega devagar sozinho, mais rápido dentro do carro e enche rápido perto do mar (praias e cais).
- Respingos, poças que secam com o tempo, gotas na tela quando você é atingido e o chiado do esguicho no som.
- As viaturas dos Fiscais da Glicose têm canhão de água no teto. Elas aguentam mais água que um carro comum, mas encharcadas ficam paradas por alguns segundos.

## Pessoas mais bonitas

- Corpo articulado: coxa e canela com joelho, braço e antebraço com cotovelo, mãos, pescoço, quadril e tronco mais largo nos ombros.
- Passada natural: o joelho dobra quando a perna vem para a frente, os braços balançam ao contrário das pernas, o corpo sobe e desce e inclina ao correr; o pé mais baixo sempre apoia no chão.
- Rosto com olhos, sobrancelhas e nariz (de perto), e seis estilos de cabelo: curto, comprido, coque, black power, boné e raspado.
- Roupas variadas: regata, manga curta ou comprida; calça, bermuda, saia ou vestido; tênis ou chinelo de dedo. Tons de pele, alturas e corpos diferentes, e gente de cabelo grisalho.
- Sombra suave no chão. A Tia das Balas segura a bandeja com os dois braços e o herói segura a arma de água.

## Ruas vivas

- **Pedestres seguem caminho**: no fim do quarteirão viram a esquina para a rua vizinha em vez de dar meia-volta. Às vezes atravessam: param na beira, olham para os dois lados e só vão quando não vem carro; os carros esperam quem já está atravessando.
- **Grupos conversando**: cerca de um quarto das pessoas fica parado em rodinhas de 2 ou 3 na frente de lojas, mercados, pontos de ônibus e quiosques da orla (ou na calçada de ruas movimentadas), viradas umas para as outras; quem está falando gesticula. Depois de um tempo o grupo se desfaz e cada um segue seu caminho. Na orla, alguns grupos ficam debaixo de um guarda-sol.
- **Objetos**: sacolas de compras, guarda-sol fechado no ombro e prancha de isopor debaixo do braço perto das praias.
- **Câmera livre**: arraste o dedo na metade direita da tela (ou o mouse com o botão esquerdo) para olhar em volta, a pé ou no carro; 1,5 s depois de soltar ela volta para trás do jogador.
- **Celular deitado**: em telas baixas, missão, carteira, minimapa, botões e pedais não se sobrepõem mais. O cartão do bairro some nessas telas (o nome do bairro continua no canto superior esquerdo).

## Ilha viva: moradores e rotinas

- **Cada pessoa mora num lugar**: cada casa tem 4 ou 5 moradores e 1 ou 2 carros; cada prédio tem de 20 a 30 moradores e de 5 a 10 carros. São cerca de 380 mil moradores e 118 mil carros na Ilha, cada um com nome, idade, endereço (rua, número, apartamento e bairro) e ocupação: criança, estudante, universitário, trabalhador, do lar, aposentado ou taxista.
- **Rotina de cada um**: trabalho no comércio, nos mercados, no Galeão, nas barcas do Cocotá ou no Ilha Plaza; escola de manhã ou à tarde; padaria cedinho para os aposentados; praça, praia ou mercado no fim do dia; bar à noite; plantão noturno no Galeão e taxistas da madrugada. Os horários são espalhados (ninguém sai todo mundo junto) e cada um escolhe ir a pé, de carro ou de ônibus conforme a distância e se tem carro.
- **Trânsito com destino**: não existe mais carro aleatório para encher o mapa. Cada carro que aparece é de um morador que está indo de casa para algum lugar (ou voltando). Ele sai da garagem pela rua de casa, pega as vias principais (a rota prefere avenidas e estradas mais rápidas) e, ao chegar, estaciona na porta do destino. Só aparece quem está mesmo a caminho naquela hora; quem sai de perto da câmera volta a aparecer depois no ponto certo da viagem.
- **Ônibus com linha e horário**: os ônibus fazem linhas entre os pontos da Ilha, com saídas a cada 20 minutos de dia e de hora em hora de madrugada, e levam quem está esperando no ponto.
- **Gente nas praças e praias**: quem tem passeio marcado fica em rodinhas na praça, na orla ou na porta da padaria até a hora de voltar, e então vai para casa a pé pelas ruas.
- **Conversar**: chegue perto de alguém a pé e aperte F (ou o botão de ação) para **conversar**. A pessoa para, vira para você e conta nome, idade, onde mora, quantos moram na casa ou no prédio, quais carros a família tem, onde trabalha ou estuda, os horários da rotina e o que está fazendo agora.
- **Carro emprestado tem dono**: ao pedir um carro com licença, quem responde é o dono pelo nome; ele desce e segue a pé até onde ia. Se a missão pede um tipo de carro e não tem nenhum por perto, um vizinho que tem esse carro sai para resolver alguma coisa.
- **Dia de 50 minutos**: um dia inteiro na Ilha dura 50 minutos reais (1 segundo real = 28,8 segundos na Ilha) e todo mundo cumpre a rotina dentro desse ciclo. A hora aparece no alto da tela; no painel inicial dá para escolher manhã, almoço, fim de tarde ou noite. De madrugada as ruas ficam quase vazias; na hora do rush, cheias.
- **Mesmo lugar, mesmo momento, mesmo carro**: a posição de cada carro e de cada pessoa é calculada só pela agenda do dia (saída marcada para chegar na hora). Passando pelo mesmo lugar no mesmo momento do ciclo, em qualquer dia, você encontra os mesmos carros nos mesmos pontos.
- **Onde está o carro de cada um**: quem chega de carro estaciona sempre na mesma vaga perto do destino, desce e entra a pé. O carro fica lá até a hora de voltar (ao passar perto, o jogo mostra de quem é e onde o dono está) e depois sai da vaga para levar o dono para casa.
- **Salvar e continuar depois**: o jogo salva sozinho a cada 30 segundos, ao pausar e ao fechar a página; na pausa há o botão **SALVAR JOGO**. Ao abrir de novo, **CONTINUAR** volta ao mesmo dia e hora, no mesmo lugar, a pé ou no carro, com o carro estacionado onde ficou, a energia, a água e a missão.

## Controles de toque (iPad e celular)

- **A pé**: joystick analógico. Encoste o polegar em qualquer ponto da metade esquerda da tela e arraste: para cima anda, inclinando vira, empurrando até o fim corre.
- **No carro**: ‹ › e FREIO/GÁS respondem na hora e dá para deslizar o dedo de um botão para o outro sem soltar (de GÁS para FREIO, de ‹ para ›), com área de toque maior que o desenho do botão.
- Sem lupa, menu de seleção ou zoom do iOS ao segurar os botões; os desfoques de fundo saem nos aparelhos de toque para não pesar na GPU.

Controles: WASD/setas (dirige ou anda), F sai, entra, pede carro ou conversa, Espaço/Q (segurar) esguicha, 1-3 ou X troca a arma, Shift corre, C câmera, M mapa, G garagem, P pausa, R reposiciona, N liga/desliga o som.
