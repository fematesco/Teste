# Viagem real · ligação mínima: ao tocar numa rua do mapa durante a corrida de táxi,
# o botão mostra o destino com o preço estimado.
R("$('jump').textContent='Ir para '+(q.s.name||'via local')+' →';redraw()",
  "$('jump').textContent='Ir para '+(q.s.name||'via local')+' →';if(typeof taxiMapHint==='function')taxiMapHint(q);redraw()")
