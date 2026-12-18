# P1 · ligações mínimas: aba Agenda logo depois de Hoje, ficha do contato, opções extras
# na conversa e competências na entrevista de emprego.
R("[['hoje','Hoje'],['ir','GPS']", "[['hoje','Hoje'],['agenda','Agenda'],['ir','GPS']")
R_after("function vidaTabs11(){", "btn('find'+r,'GPS: onde mora')+'</div>'",
        "btn('ficha'+r,'👤 Ficha e convites')+btn('find'+r,'GPS: onde mora')+'</div>'")
R_after("function vidaTabs11(){", "acts['find'+r]=()=>{let [X,Z]=doorOf(homeOf(r));gpsSet(X,Z,'Casa de '+R.n)}}",
        "acts['find'+r]=()=>{let [X,Z]=doorOf(homeOf(r));gpsSet(X,Z,'Casa de '+R.n)};acts['ficha'+r]=()=>{CONT_SEL=r;vidaTabs()}}")
R_after("function vidaTalkMenu(w){", " o.push({t:'Provocar'",
        " for(let f of TALK_EXT){try{f(w,o)}catch(e){console.error(e)}}\n o.push({t:'Provocar'")
R(".45+VIDA.xp*.01+(VIDA.humor-50)/300", ".45+VIDA.xp*.01+skJobBonus(v.title)+(skLevel('comunicacao')>=50?.05:0)+(VIDA.humor-50)/300")
