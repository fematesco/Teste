// ===================== v19 · rolagem em todas as telas =====================
// O jogo usa "touch-action:none" em tudo (para o joystick e a câmera). Isso impedia rolar com
// o dedo o celular do jogo, os menus e os painéis — por exemplo a configuração da IA.
// Aqui as telas com conteúdo liberam o arraste vertical e rolam até o fim.
{
 let st = document.createElement('style')
 st.textContent = `
#vPhone,#vPhone *,#vAsk,#vAsk *,#aiTalk,#aiTalk *,#aiIntv,#aiIntv *,.rolar,.rolar *{touch-action:pan-y}
#vTabs,#vTabs *{touch-action:pan-x pan-y}
#vBody,#vAsk .box,#aiTalk .log,#aiTalk .msgs,#aiIntv .box,.rolar{overflow-y:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#vBody{min-height:0}
#vAsk .box{max-height:88vh;max-height:88dvh}
#vPhone input,#vPhone textarea,#aiTalk input,#aiIntv input,#aiIntv textarea{user-select:text;-webkit-user-select:text;touch-action:manipulation}
@media (max-width:700px){
 #vPhone .ph{grid-template-columns:1fr!important;grid-template-rows:auto auto 1fr!important;height:96vh;height:96dvh}
 #vPhone .phh{grid-column:1!important;grid-row:1!important}
 #vTabs{grid-column:1!important;grid-row:2!important;display:flex!important;overflow-x:auto!important;overflow-y:hidden!important;max-height:52px}
 #vTabs button{flex:none!important;width:auto!important;padding:8px 10px!important}
 #vBody{grid-column:1!important;grid-row:3!important;border-left:none!important}
}`
 document.head.appendChild(st)
}
