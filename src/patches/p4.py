# P4 · perfis gráficos: os números fixos da base viram variáveis que ui/graficos.js ajusta
# (econômico, equilibrado, alto). Sem o módulo, os valores padrão são os mesmos de antes.

# população visível perto do jogador (carros e pedestres)
R("if(c.m===2&&nc>=36||c.m!==2&&nw>=44)continue",
  "if(c.m===2&&nc>=(window.GFX_CARS||36)||c.m!==2&&nw>=(window.GFX_PEDS||44))continue")
# teto da resolução (pixel ratio) por perfil
R("1.75)*(window.gq||1)", "(window.GFX_PR||1.75))*(window.gq||1)")
# resolução adaptativa: o piso depende do perfil (econômico desce mais)
R("if(avg>1/38&&gq>.6)gq=max(.6,gq-.1)",
  "if(avg>1/38&&gq>(window.GFX_GQMIN||.6))gq=max(window.GFX_GQMIN||.6,gq-.1)")
# neblina mais fechada no econômico (esconde o que não é desenhado)
R("scene.fog.density=vista>=0?.0032:.0052",
  "scene.fog.density=(vista>=0?.0032:.0052)*(window.GFX_FOG||1)")
# raio dos quarteirões detalhados ao redor do jogador
R("if(hypot(x-u*96-48,t-v*96-48)>235)continue",
  "if(hypot(x-u*96-48,t-v*96-48)>(window.GFX_BLK||235))continue")
