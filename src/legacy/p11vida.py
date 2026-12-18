s=open('vida10_v10.bak',encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
for f in ['vidaClockOut','vidaPromote','vidaVagas','vidaApply','vidaInterview','vidaMakeJob','workday','vidaDay','vidaPay','vidaHomeDeal','vidaTalkMenu','vidaContext','vidaObj','vidaBar','vidaTabs']:
    R('function '+f+'(','function '+f+'10(')
R(""" vidaNote('Começou a vida na Ilha: solteiro, morando num barraco no Dendê, com '+money(250)+' no bolso.')""",""" vida11Fix()
 vidaNote('Começou a vida na Ilha: solteiro, morando num barraco no Dendê, com '+money(250)+' no bolso.')""")
R("""  say([['Você','Mais um dia na Ilha. Barraco pequeno, mas é meu canto… pelo menos até o fim do mês, que o aluguel é '+money(VIDA.home.rent)+'.'],
   ['Você','Entro às '+clockTxt(VIDA.job.sh[0])+' como '+VIDA.job.title.toLowerCase()+' n'+placeName(VIDA.job.p)+'. Dá pra ir a pé ou de ônibus (R$ 4,70).'],
   ['Dica','Toque em CELULAR (ou tecla V) para ver horários, vagas, carros, imóveis, móveis e contatos. O ponto do trabalho é batido com F na porta.']])""",
"""  say([['Você','Mais um dia na Ilha. Barraco pequeno, mas é meu canto. O aluguel é '+money(VIDA.home.rent)+' por mês, e as contas vêm todo domingo.'],
   ['Você','Entro às '+clockTxt(VIDA.job.sh[0])+' como '+VIDA.job.title.toLowerCase()+' n'+placeName(VIDA.job.p)+'. Escala 5x1, salário pago por dia. Dá pra ir a pé ou de ônibus (R$ 4,70).'],
   ['Dica','No CELULAR (tecla V): GPS, vagas, bicos, estudo, banco, saúde e contatos. Guarde dinheiro durante a semana para pagar tudo no domingo. Equilibre trabalho, descanso, comida e as pessoas.']])""")
R(""" VIDA={...v,sold:new Set(v.sold||[])};DI.money=v.money""",""" VIDA={...v,sold:new Set(v.sold||[])};DI.money=v.money;vida11Fix()""")
R(""" VIDA.sono=sleeping?cl(VIDA.sono+m/4.2,0,100):cl(VIDA.sono-m/11.5,0,100)""",""" VIDA.sono=sleeping?cl(VIDA.sono+m/4.2,0,100):cl(VIDA.sono-m/11.5*(VIDA.peso&&imc()>30?1.12:1),0,100)
 vidaMeta(m,sleeping)""")
R(""" let gm=dt*CLK.scale/60;vidaNeeds(gm,false)""",""" let gm=dt*clkRate()/60;vidaNeeds(gm,false)""")
R("""if(d<40)VIDA.car.km+=d}""","""if(d<40)VIDA.car.km+=d/1000}""")
R(""" if(VIDA.money!==DI.money)VIDA.money=DI.money""",""" if(VIDA.money!==DI.money)VIDA.money=DI.money
 vida11Tick(dt)""")
R(""" DI.money-=BUS_FARE
 vidaSkip(m,""",""" DI.money-=BUS_FARE;vidaBurn(70)
 vidaSkip(m,""")
R(""" VIDA.car={kind:c.kind,color:c.color,year:c.year,km:c.km||0}""",""" VIDA.car={kind:c.kind,color:c.color,year:c.year,km:c.km||0,dmg:0}""")
R("""let rem=-due*60/CLK.scale*7""","""let rem=-due*60/clkRate()*7""")
R("CLK.min=VIDA.job?max(5*60,VIDA.job.sh[0]-95):6*60","CLK.min=VIDA.job?max(5*60,VIDA.job.sh[0]-55):6*60")
R(" return vidaMakeJob(best,T.id,1)"," let J=vidaMakeJob(best,T.id,1);J.off=0;return J")
open('vida10.js','w',encoding='utf-8').write(s)
print('ok')
