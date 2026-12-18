p='/home/user/Teste/index.html';s=open(p,encoding='utf-8').read()
a='<title>Ilha GT • Rio de Janeiro</title>'
s=s.replace(a,a+'<meta name="claude:search" content="Jogo de direção 3D em mundo aberto pela Ilha do Governador, no Rio de Janeiro, com ruas reais do OpenStreetMap. O jogador escolhe um carro e dirige por bairros com muros e caixas d\'água, morros com casas de tijolo e lajes, praias com quiosques, a barca do Cocotá e aviões pousando no Galeão. Estilo arcade colorido, parecido com jogos de corrida de mundo aberto.">',1)
open(p,'w',encoding='utf-8').write(s)
