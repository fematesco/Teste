# P3 · idade dos filhos pelo calendário biológico configurável (familia.js: kidAge)
# antes: 12 dias de jogo = 1 ano, fixo no código; agora: FAM.dpa (padrão 28), com migração.
R("'+VIDA.kids.map(k=>k.name+' ('+floor((CLK.day-k.born)/12)+' anos)')",
  "'+VIDA.kids.map(k=>k.name+' ('+kidAge(k)+' anos)')")
R("let age=floor((CLK.day-k.born)/12);", "let age=kidAge(k);")
R("V.kids.map(k=>k.name+' ('+floor((CLK.day-k.born)/12)+' anos)')",
  "V.kids.map(k=>k.name+' ('+kidAge(k)+' anos)')")

# cache de rotas da população: a chave é a vaga de saída (vaga*2+perna) e não diz se a rota é de carro
# ou a pé. Se o modo da vaga muda (morador vendeu o carro, evento do calendário, plano refeito), uma
# rota de carro podia voltar para uma caminhada (rt.roads indefinido em spawnWalkLeg). Confere o tipo.
R("let P=POP,c=P.routes.get(key);if(c!==undefined)return c",
  "let P=POP,c=P.routes.get(key);if(c!==undefined&&(!c||(mode===2?c.edges:c.roads)))return c")
