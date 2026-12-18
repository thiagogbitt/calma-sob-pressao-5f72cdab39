// Calma sob Pressão · sem servidor: tudo fica no aparelho de quem usa. A pessoa só toca, nunca escreve.
const CHAVE = "calmasobpressao", N = DIAS.length;
const $ = s => document.querySelector(s), app = $("#app"), nav = $("#nav"), sos = $("#sos");
const p2 = x => String(x).padStart(2, "0");
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`; };
const HORAS = ["07:00","12:00","18:00","20:00","21:00","22:00"];
const VAZIO = () => ({pronto:false, hora:"21:00", som:true, dias:{}, crises:[], retrato:{}});
const nivelOk = v => Number.isInteger(v) && v >= 0 && v <= 10 ? v : null;

// Aceita só o formato esperado (vale para o que está salvo e para a cópia importada)
function limpar(x) {
  const e = VAZIO(), um = (l, v) => l.includes(v) ? v : "", tem = (o, k) => typeof k === "string" && Object.hasOwn(o, k) ? k : "";
  if (!x || typeof x !== "object") return e;
  e.pronto = !!x.pronto; e.som = x.som !== false; if (HORAS.includes(x.hora)) e.hora = x.hora;
  for (let n = 1; n <= N; n++) {
    const d = x.dias?.[n];
    if (d && typeof d === "object") e.dias[n] = {estado:!!d.estado, missao:!!d.missao, reg:!!d.reg && nivelOk(d.nivel) !== null, sel:Array.isArray(d.sel) ? DIAS[n-1].o.filter(o => d.sel.includes(o)) : [], nivel:nivelOk(d.nivel), origem:um(ORIGENS, d.origem), reacao:um(REACOES, d.reacao), fim:/^\d{4}-\d\d-\d\d$/.test(d.fim) ? d.fim : ""};
  }
  for (const n of [1, N]) { const r = x.retrato?.[n]; if (Array.isArray(r) && r.length === RETRATO.length && r.every(v => [0,1,2,3].includes(v))) e.retrato[n] = r; }
  if (Array.isArray(x.crises)) e.crises = x.crises.filter(c => c && tem(CRISES, c.t) && nivelOk(c.a) !== null && nivelOk(c.b) !== null && Number.isFinite(c.q)).slice(-500).map(c => ({t:c.t, a:c.a, b:c.b, q:c.q, p:tem(PENS, c.p), m:um(BONS, c.m)}));
  return e;
}
let S; try { S = limpar(JSON.parse(localStorage.getItem(CHAVE))); } catch { S = VAZIO(); }
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); return true; }
  catch { avisar("Seu navegador não deixou salvar. Saia do modo anônimo."); return false; }
}
let tAviso;
function avisar(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("on"), 3200); }

const D = n => S.dias[n] || (S.dias[n] = {estado:false, missao:false, reg:false, sel:[], nivel:null, origem:"", reacao:"", fim:""});
const feito = n => !!S.dias[n]?.fim;
const atual = () => { for (let n = 1; n <= N; n++) if (!feito(n)) return n; return N + 1; };
const aberto = n => n === 1 || feito(n) || (n === atual() && S.dias[n-1].fim < hoje());
const total = () => Object.keys(S.dias).filter(feito).length;
function fechar(n) { const d = D(n), c = !d.fim && d.estado && d.missao && d.reg; if (c) d.fim = hoje(); salvar(); return c; }
function depois(n, aviso) { if (fechar(n)) cumprida(n); else { ir("hoje", n); avisar(aviso); } }

// ---------- sessão guiada: uma cena atrás da outra, sozinha ----------
let T = null, som = null, trava = null;
function tom(f) {
  if (!S.som) return;
  try {
    if (!ligarSom()) return;
    const o = som.createOscillator(), g = som.createGain(), t = som.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .9);
    o.connect(g).connect(som.destination); o.start(); o.stop(t + 1);
  } catch {}
}
// Voz do Sargento: áudios prontos em voz/ (lista em voz.js). Sem áudio, fica só o texto. Nunca usa a voz do aparelho.
const audios = new Map(); let tocando = null;
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {} // iPhone no silencioso também toca
function ligarSom() { try { som = som || new (window.AudioContext || window.webkitAudioContext)(); som.resume(); } catch {} return som; }
function carregar(t) {
  if (!VOZ[t] || !ligarSom()) return null;
  if (!audios.has(t)) audios.set(t, fetch("voz/" + VOZ[t]).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => som.decodeAudioData(b, ok, no))).catch(() => { audios.delete(t); return null; }));
  return audios.get(t);
}
let vez = 0; // cada fala nova, ou cada troca de tela, cancela a anterior
const calar = () => { vez++; try { tocando?.stop(); } catch {} tocando = null; };
async function falar(t, de = 0) {
  calar(); if (!S.som) return;
  const minha = vez, ini = Date.now(), b = await carregar(t);
  if (!b || vez !== minha || T?.pausa || !S.som || Date.now() - ini > 1500) return; // chegou tarde: não fala por cima da próxima cena
  if (de >= b.duration) return;
  calar(); const f = som.createBufferSource(); f.buffer = b; f.connect(som.destination); f.start(0, de); tocando = f;
}
async function acordado() { try { trava = await navigator.wakeLock?.request("screen"); } catch {} }

const texto = (g, l) => l.map(([t, s, e = .4]) => ({g, t, s, e}));
const respira = (k, v = RESP[k].v) => [{g:"Respiração", t:`${RESP[k].n}. ${RESP[k].d}`, s:9, e:.4}, ...Array.from({length:v}, () => RESP[k].c.map(([t, s, e]) => ({g:"Respiração", t, s, e, r:1}))).flat()];
const presenca = (n = 6) => texto("Presença", PRESENCA.slice(0, n));
const feliz = () => FELIZ.map(([t, s, e, r]) => ({g:"Momento feliz", t, s, e, r}));
const silencio = l => texto("Silêncio no caos", l ? l.map(i => SILENCIO[i]) : SILENCIO);
// A cada semana, mais silêncio
const estado = n => [...respira(DIAS[n-1].r, 3), ...presenca(n === 2 ? 9 : 6), ...feliz(), ...silencio(n <= 7 ? [1,3,4,5,7] : null)];
const minutos = l => Math.max(1, Math.round(l.reduce((a, p) => a + p.s, 0) / 60));

function sessao(l, fim, sair) {
  T = {l, i:-1, pausa:false, fim, sair}; nav.hidden = sos.hidden = true; $("#aviso").classList.remove("on"); acordado();
  app.innerHTML = `<div class="palco"><div class="barra"><i id="bar" style="width:0"></i></div><h2 tabindex="-1" id="foco"></h2><div class="meio"><div class="roda"><i></i><b id="num"></b></div><p class="passo" id="txt" aria-live="polite"></p></div><p class="mudo">Ficou tonto? Pare e respire normal. Não faça dirigindo.</p><div class="pontas"><button class="lk" data-a="sairGuia">Sair</button><button class="lk" data-a="pausar" id="pausa">Pausar</button><button class="lk" data-a="som" id="som">${S.som ? "Som ligado" : "Som desligado"}</button><button class="lk" data-a="pular">Pular</button></div></div>`;
  $(".roda i").offsetWidth; T.id = setInterval(passo, 100); cena(); $("#foco").focus({preventScroll:true});
  if (S.som) new Set(l.map(p => p.t)).forEach(carregar);
}
function cena() {
  const p = T.l[++T.i];
  if (!p) { const f = T.fim; pararGuia(); return f(); }
  T.resta = p.s; T.ate = Date.now() + p.s * 1000;
  $("#foco").textContent = p.g; $("#txt").textContent = p.t; $("#txt").classList.toggle("curto", !!p.r && p.t.length < 32); $("#num").textContent = p.r ? p.s : "";
  $("#bar").style.width = T.i / T.l.length * 100 + "%"; escala(p.e, p.r ? p.s : Math.min(p.s, 4)); falar(p.t);
  if (p.r) { tom(p.e === 1 ? 392 : 294); navigator.vibrate?.(p.e === 1 ? 60 : 30); }
}
function escala(e, s) { const i = $(".roda i"); if (i) { i.style.transitionDuration = s + "s"; i.style.transform = `scale(${e})`; } }
function passo() {
  if (!T || T.pausa) return;
  const r = Math.max(0, Math.ceil((T.ate - Date.now()) / 1000));
  if (r === 0) return cena();
  if (r !== T.resta) { T.resta = r; if (T.l[T.i].r) $("#num").textContent = r; }
}
function pararGuia() { if (T) clearInterval(T.id); T = null; calar(); trava?.release?.().catch(() => {}); trava = null; }

// ---------- peças de tela ----------
function ponteiro(v) {
  const P = (a, r) => [130 + r * Math.cos(a), 122 + r * Math.sin(a)].map(x => x.toFixed(1)), ang = Math.PI * (1 + (v ?? 0) / 10);
  const arco = b => `M${P(Math.PI, 100)} A100 100 0 0 1 ${P(b, 100)}`;
  return `<svg class="gauge" viewBox="0 0 260 160" role="img" aria-label="${v === null ? "Pressão de hoje ainda sem registro" : `Pressão em ${v} de 10`}"><path class="arco" d="${arco(2*Math.PI)}"/>${v ? `<path class="cheio" d="${arco(ang)}"/>` : ""}${v === null ? "" : `<path class="pont" d="M${P(ang, 62)} L${P(ang, 84)}"/>`}<text x="130" y="120" font-size="${v === null ? 24 : 62}">${v === null ? "sem registro" : v}</text><text class="leg" x="30" y="148">calmo</text><text class="leg" x="228" y="148">no limite</text></svg>`;
}
const niveis = (id, v) => `<div class="niv" role="group" aria-label="Nível de 0 a 10">${Array.from({length:11}, (_, i) => `<button data-a="marca" data-g="${id}" data-v="${i}" aria-pressed="${v === i}">${i}</button>`).join("")}</div><div class="pontas"><span>calmo</span><span>no limite</span></div>`;
const chips = (id, l, v) => `<div class="chips">${l.map(t => `<button data-a="marca" data-g="${id}" data-v="${t}" aria-pressed="${v === t}">${t}</button>`).join("")}</div>`;
const lista = (a, l) => `<div>${l.map(([v, t, d]) => `<button class="op" data-a="${a}" data-v="${v}"><b>${t}</b>${d ? `<span>${d}</span>` : ""}</button>`).join("")}</div>`;
let F = {}; // o que está marcado na tela aberta
const tarefa = (a, ok, t, p, n) => `<button class="tarefa ${ok ? "ok" : ""}" data-a="${a}" data-n="${n}"><span class="q" aria-hidden="true">✓</span><span><b>${t}${ok ? " · feito" : ""}</b><span class="d">${p}</span></span></button>`;
const voltar = (t, n, l = "Voltar") => `<button class="lk" data-a="ir" data-t="${t}" data-n="${n || 0}">${l}</button>`;
const fala = t => `<p class="fala"><b>Sargento Bittencourt</b>${t}</p>`;
const CVV = `<p class="alerta">Se você pensa em se machucar, ligue <a href="tel:188">188</a> (CVV, de graça, 24 horas). Se alguém corre perigo ou você acha que pode machucar alguém, ligue <a href="tel:190">190</a>.</p>`;
const RAIVA = `<p class="alerta">Saia de perto. Não dirija e fique longe de arma. Se acha que pode machucar alguém, ligue <a href="tel:190">190</a>.</p>`;

// ---------- telas ----------
let tela = "agora", verDia = null, passoE = 0, entrou = false;
function ir(t, n) {
  calar(); tela = t; verDia = n || null; desenhar(); scrollTo(0, 0);
  const h = app.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus({preventScroll:true}); }
}
function desenhar() {
  nav.hidden = !S.pronto || tela === "sos"; sos.hidden = !S.pronto || !["hoje","dias","relatorio"].includes(tela);
  if (!S.pronto) { app.innerHTML = entrada(); return; }
  nav.innerHTML = [["agora","Agora"],["hoje","Meu dia"],["dias","21 dias"],["relatorio","Relatório"]].map(([k, t]) => `<button data-a="ir" data-t="${k}" ${tela === k ? 'aria-current="page"' : ""}>${t}</button>`).join("");
  app.innerHTML = ({dias:tDias, relatorio:tRelatorio, missao:tMissao, registro:tRegistro, retrato:tRetrato, agora:tAgora, sos:tSos, ajustes:tAjustes, ajuda:tAjuda}[tela] || tHoje)();
}
function entrada() {
  if (passoE === 0) return `<section class="capa inicio"><img src="assets/sargento.webp" width="860" height="1121" alt="Sargento Bittencourt"><h1>Calma sob Pressão</h1><p style="font-size:19px;margin:14px 0 22px">21 dias para treinar o controle quando a pressão aperta, com um veterano das Forças Especiais.</p><button class="bt" data-a="passoE" data-n="1">Começar</button><button class="lk" data-a="importar">Já comecei em outro aparelho</button></section>`;
  if (passoE === 1) return `<section class="pilha"><h2>Antes de começar</h2><p>Isto é treino de hábito. Não é tratamento e não substitui médico nem psicólogo.</p><p>Procure um profissional se a tristeza, o medo ou a raiva atrapalham a sua vida há semanas, se você tem crises fortes ou se já machucou alguém. Você pode usar o aplicativo junto com o tratamento.</p><p>Está grávida ou tem problema de coração, de pressão ou de pulmão? Não prenda o ar: nas partes de segurar, respire normal.</p>${CVV}<p class="mudo">Você não escreve nada, só toca. O que marcar fica neste aparelho.</p><button class="bt" data-a="abrir">Entendi</button></section>`;
}
// Primeira tela: a pessoa escolhe o que incomoda e o Sargento conduz
function tAgora() {
  const g = q => `<div class="escolha">${Object.entries(CRISES).filter(([, c]) => (c.g === "duvida") === q).map(([k, c]) => `<button class="op" data-a="sosTipo" data-v="${k}"><b>${c.n}</b><span>${c.d}</span></button>`).join("")}</div>`;
  return `<section><h1 class="perg">O que está incomodando você agora?</h1><p class="sub">Toque no que mais parece. Eu conduzo você.</p><h2 class="grupo">A pressão que chegou</h2>${g(false)}<h2 class="grupo">A dúvida que não sai</h2>${g(true)}<button class="bt sec esp" data-a="ir" data-t="hoje">Estou bem, quero treinar o dia</button><p class="mudo" style="margin:14px 0">Aumente o volume.</p>${CVV}</section>`;
}
function tHoje() {
  const n = verDia || atual();
  if (n > N) return `<section class="pilha"><h1>Você foi até o fim</h1><p style="font-size:19px">21 dias. O botão Apertou agora continua aqui para quando precisar.</p><button class="bt sec" data-a="pdf">Enviar relatório em PDF</button><button class="bt sec" data-a="ir" data-t="relatorio">Ver o que mudou</button><button class="bt sec" data-a="cartao" data-n="${N}">Compartilhar a conquista</button><button class="lk" data-a="recomecar">Recomeçar do dia 1</button>${livro()}</section>`;
  const x = DIAS[n-1], d = S.dias[n] || {}, s = Math.floor((n-1) / 7), min = minutos(estado(n));
  if (aberto(n) && !d.estado && !entrou && !verDia) return `<section class="capa porta"><p class="tit">Dia ${n}</p><h1>Primeiro, o silêncio</h1><p style="font-size:19px;margin:16px 0 26px">Antes de abrir o dia, entre no estado. ${RESP[x.r].n}, presença, o seu momento mais feliz e o silêncio no caos.</p><button class="bt" data-a="estado" data-n="${n}">Entrar no estado, ${min} min</button><button class="lk" data-a="entrar">Agora não, abrir o dia</button></section>`;
  const trilho = Array.from({length:N}, (_, i) => `<i class="${feito(i+1) ? "ok" : i+1 === n ? "hj" : ""}"></i>`).join("");
  const topo = `<div class="topo"><h1>Dia ${n}</h1><p><span class="tit">${SEMANAS[s].nome}</span><br><span class="mudo">semana ${s+1} de 3</span></p></div><div class="trilho" role="img" aria-label="${total()} de ${N} dias cumpridos">${trilho}</div>`;
  if (!aberto(n)) return `<section>${topo}<h2>Por hoje é isso</h2>${ponteiro(S.dias[n-1]?.nivel ?? null)}<p style="margin:14px 0 24px">O dia ${n} abre amanhã. Se a pressão apertar antes, use o botão aqui embaixo.</p><button class="bt sec" data-a="rever" data-n="${n-1}">Rever o dia ${n-1}</button></section>`;
  return `<section>${topo}${ponteiro(d.reg ? d.nivel : null)}
  ${[1, N].includes(n) ? tarefa("retrato", !!S.retrato[n], n === 1 ? "Retrato de partida" : "Retrato de chegada", n === 1 ? "Cinco toques rápidos, para comparar no fim." : "As mesmas cinco perguntas do dia 1.", n) : ""}
  ${tarefa("estado", d.estado, "Entrar no estado", `Respiração, presença, momento feliz e silêncio, ${min} min`, n)}
  ${tarefa("missao", d.missao, x.t, d.missao ? "Toque para reler." : "Uma história curta e uma missão para hoje", n)}
  ${tarefa("registro", d.reg, "Registro da pressão", d.reg ? `${d.reacao || "Anotado"}${d.origem ? " · " + d.origem : ""}` : "No fim do dia: de 0 a 10, quanto apertou?", n)}
  <p class="mudo esp">${SEMANAS[s].frase}</p></section>`;
}
function tMissao() {
  const n = verDia, x = DIAS[n-1], d = D(n); F = {sel:[...d.sel]};
  return `<section class="pilha">${voltar("hoje", n, "Voltar ao dia " + n)}<h1 style="font-size:clamp(34px,11vw,50px)">${x.t}</h1>${CONFIG.audios ? `<audio controls preload="none" src="audios/dia-${p2(n)}.mp3"></audio>` : ""}<p class="hist">${x.h}</p><h2 class="esp" style="font-size:24px">Missão de hoje</h2><p>${x.m}</p>${[7,14,N].includes(n) ? '<button class="bt sec" data-a="ir" data-t="relatorio">Abrir o Relatório</button>' : ""}<fieldset class="esp"><legend>${x.p}</legend><div class="chips">${x.o.map(o => `<button data-a="varios" data-v="${o}" aria-pressed="${d.sel.includes(o)}">${o}</button>`).join("")}</div><p class="mudo" style="margin-top:8px">Pode marcar mais de uma. Dá para voltar e mudar mais tarde.</p></fieldset><button class="bt" data-a="missaoOk" data-n="${n}">${d.missao ? "Salvar" : "Missão recebida"}</button></section>`;
}
function tRegistro() {
  const n = verDia, d = D(n); F = {nivel:d.nivel, origem:d.origem, reacao:d.reacao};
  return `<section class="pilha">${voltar("hoje", n, "Voltar ao dia " + n)}<h2>Registro da pressão</h2><p>Pense no momento mais tenso de hoje.</p><fieldset class="esp"><legend>Quanto apertou?</legend>${niveis("nivel", d.nivel)}</fieldset><fieldset class="esp"><legend>De onde veio?</legend>${chips("origem", ORIGENS, d.origem)}</fieldset><fieldset class="esp"><legend>O que você fez?</legend>${chips("reacao", REACOES, d.reacao)}</fieldset><button class="bt esp" data-a="registroOk" data-n="${n}">Guardar registro</button></section>`;
}
function tRetrato() {
  const n = verDia; F = {r:[...(S.retrato[n] || [])]};
  return `<section class="pilha">${voltar("hoje", n, "Voltar ao dia " + n)}<h2>${n === 1 ? "Retrato de partida" : "Retrato de chegada"}</h2><p>Nos últimos sete dias, com que frequência isso aconteceu? Serve só para você se comparar. Não é diagnóstico.</p>${RETRATO.map((t, i) => `<fieldset class="esp"><legend>${t}</legend><div class="chips">${FREQ.map((f, v) => `<button data-a="marca" data-g="r${i}" data-v="${v}" aria-pressed="${F.r[i] === v}">${f}</button>`).join("")}</div></fieldset>`).join("")}<button class="bt esp" data-a="retratoOk" data-n="${n}">Guardar retrato</button></section>`;
}
function tDias() {
  const av = [...Object.entries(RESP).map(([k, r]) => [k, r.n, r.d]), ["presenca","Presença do sniper","Três que vê, dois que ouve, um que sente. Depois, um só de cada."], ["feliz","Momento feliz","Lembre do seu melhor momento enquanto respira."], ["silencio","Silêncio no caos","Limpe a cabeça e fique no intervalo."]];
  return `<section><h2 style="margin-bottom:26px">21 dias</h2>${SEMANAS.map((s, i) => `<h3>Semana ${i+1}: ${s.nome}</h3><p class="mudo">${s.frase}</p><div class="grade">${Array.from({length:7}, (_, j) => { const n = i*7+j+1, ok = feito(n), ab = aberto(n); return `<button class="${ok ? "ok" : n === atual() ? "hj" : ""}" ${ab ? "" : "disabled"} data-a="rever" data-n="${n}" aria-label="Dia ${n}${ok ? ", cumprido" : ab ? "" : ", fechado"}">${n}</button>`; }).join("")}</div>`).join("")}<h3>Treinar a qualquer hora</h3><p class="mudo" style="margin-bottom:10px">Cada um leva cerca de um minuto.</p>${lista("avulso", av)}</section>`;
}

// ---------- contas do relatório (tela e PDF usam as mesmas) ----------
const media = l => l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1).replace(".", ",") : "·";
const conta = l => { const m = {}; l.filter(Boolean).forEach(x => m[x] = (m[x] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
function dados() {
  const dias = Object.keys(S.dias).map(Number).filter(n => S.dias[n].reg), c = S.crises, sel = n => (S.dias[n]?.sel || []).filter(o => !/^Ainda n/.test(o));
  const tipo = Object.keys(CRISES).map(k => [k, c.filter(x => x.t === k)]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length);
  const org = conta(dias.map(n => S.dias[n].origem)), rea = conta(dias.map(n => S.dias[n].reacao)), pen = conta(c.map(x => x.p)), bom = conta(c.map(x => x.m));
  const plano = [
    ["O que costuma me acender", [org[0]?.[0], ...sel(7)].filter(Boolean).join(", "), "seus registros"],
    ["Onde eu sinto primeiro", sel(2).join(", "), "o dia 2"],
    ["Como eu respiro", tipo[0] ? `${RESP[CRISES[tipo[0][0]].r].n}. ${RESP[CRISES[tipo[0][0]].r].d}` : "", "o botão Apertou agora"],
    ["O que eu digo para mim", sel(13)[0] || bom[0]?.[0] || "", "o dia 13"],
    ["Com quem eu falo", sel(18).join(", "), "o dia 18"]
  ];
  return {dias, c, tipo, org, rea, pen, plano, sem:[0,1,2].map(i => media(dias.filter(n => Math.floor((n-1)/7) === i).map(n => S.dias[n].nivel)))};
}
const barras = l => l.length ? `<ul class="linhas">${l.map(([t, v]) => `<li><span>${t}</span><span><i style="width:${v / l[0][1] * 100}%"></i></span><b>${v}</b></li>`).join("")}</ul>` : '<p class="mudo">Nada marcado ainda.</p>';
function tRelatorio() {
  const R = dados(), [s1, s2, s3] = R.sem;
  const graf = `<svg class="graf" viewBox="0 0 336 134" role="img" aria-label="Pressão por dia. Média da semana 1: ${s1}, semana 2: ${s2}, semana 3: ${s3}">${[0,5,10].map(v => `<path class="g" d="M18 ${112-v*10}H336"/><text x="0" y="${116-v*10}">${v}</text>`).join("")}${R.dias.map(n => { const h = Math.max(2, S.dias[n].nivel*10); return `<rect class="b" x="${6+n*15}" y="${112-h}" width="10" height="${h}" rx="1"/>`; }).join("")}${[1,7,14,21].map(n => `<text x="${11+n*15}" y="128" text-anchor="middle">${n}</text>`).join("")}</svg>`;
  return `<section class="pilha"><h2>Seu relatório</h2>${R.dias.length ? `${graf}<div class="tres">${R.sem.map((v, i) => `<p><b class="tit">${v}</b>semana ${i+1}</p>`).join("")}</div><h3 class="esp">De onde vem a pressão</h3>${barras(R.org)}<h3 class="esp">O que você faz</h3>${barras(R.rea)}` : "<p>O relatório se monta sozinho com o que você marca. Faça o primeiro registro hoje, no fim do dia.</p>"}
  <h3 class="esp">Apertou agora</h3>${R.c.length ? `<p>${R.c.length} ${R.c.length === 1 ? "vez" : "vezes"}. Na média, a pressão estava em ${media(R.c.map(x => x.a))} antes e ${media(R.c.map(x => x.b))} depois.</p><table><thead><tr><th scope="col">Momento</th><th scope="col">Vezes</th><th scope="col">Antes</th><th scope="col">Depois</th></tr></thead><tbody>${R.tipo.map(([k, l]) => `<tr><td>${CRISES[k].n}</td><td>${l.length}</td><td>${media(l.map(x => x.a))}</td><td>${media(l.map(x => x.b))}</td></tr>`).join("")}</tbody></table>${R.pen.length ? `<h3 class="esp">O que sua cabeça mais disse</h3>${R.pen.slice(0, 3).map(([k]) => `<p><b>"${PENS[k].t}"</b><br>${PENS[k].v}</p>`).join("")}` : ""}` : '<p class="mudo">Nenhum momento ainda. Teste o botão uma vez com calma, para saber o caminho.</p>'}
  ${S.retrato[1] && S.retrato[N] ? `<h3 class="esp">Dia 1 e dia 21</h3><table><thead><tr><th scope="col">Nos 7 dias antes</th><th scope="col">Dia 1</th><th scope="col">Dia 21</th></tr></thead><tbody>${RETRATO.map((t, i) => `<tr><td>${t}</td><td>${FREQ[S.retrato[1][i]]}</td><td>${FREQ[S.retrato[N][i]]}</td></tr>`).join("")}</tbody></table>` : ""}
  <h3 class="esp">Meu plano de pressão</h3><p>Ele se monta sozinho com as suas escolhas.</p><dl class="plano">${R.plano.map(([t, v, q]) => `<dt>${t}</dt><dd${v ? "" : ' class="mudo"'}>${v || `Aparece com ${q}.`}</dd>`).join("")}</dl>
  <button class="bt sec" data-a="pdf">Enviar em PDF</button><p class="mudo">Vai só o que aparece aqui. No celular, escolha o WhatsApp e para quem mandar.</p><button class="lk" data-a="ir" data-t="ajustes">Ajustes e cópia</button></section>`;
}
const livro = () => CONFIG.linkLivro ? `<p class="mudo esp">Várias histórias daqui estão no livro Até o Fim. <a href="${CONFIG.linkLivro}" target="_blank" rel="noopener" style="color:var(--creme)">Ver o livro</a></p>` : "";
function tAjustes() {
  return `<section class="pilha">${voltar("relatorio")}<h2>Ajustes e cópia</h2><h3>Lembrete diário</h3><div class="chips">${HORAS.map(h => `<button data-a="hora" data-v="${h}" aria-pressed="${S.hora === h}">${h}</button>`).join("")}</div><button class="bt sec" data-a="agenda">Pôr na agenda do celular</button><h3 class="esp">Cópia de segurança</h3><p>Tudo mora neste aparelho. Guarde uma cópia antes de trocar de celular ou limpar o navegador.</p><button class="bt sec" data-a="exportar">Salvar cópia</button><button class="bt sec" data-a="importar">Abrir uma cópia</button><button class="lk" data-a="ir" data-t="ajuda">Ajuda e limites</button><p class="mudo">Versão ${CONFIG.versao}</p>${livro()}</section>`;
}
function tAjuda() {
  return `<section class="pilha">${voltar("ajustes")}<h2>Ajuda e limites</h2>${CVV}<h3>Quando procurar um profissional</h3><p>Se o sofrimento dura semanas, se as crises se repetem, se você bebe ou usa algo para aguentar, ou se já machucou alguém. No SUS, procure a UBS ou o CAPS da sua cidade.</p><h3>Dor no peito</h3><p>Dor forte, falta de ar que não passa ou desmaio pedem socorro. Ligue <a class="tel" href="tel:192">192</a> (SAMU).</p><h3>Violência em casa</h3><p>Se você sofre ou vê violência contra a mulher, ligue <a class="tel" href="tel:180">180</a>. Em perigo imediato, <a class="tel" href="tel:190">190</a>. Criança, idoso ou pessoa com deficiência em risco: ligue <a class="tel" href="tel:100">100</a>.</p><h3>Respiração</h3><p>Não prenda o ar se você está grávida ou tem problema de coração, de pressão ou de pulmão. Use a respiração 4 por 6 e fale com o seu médico.</p><h3>Perdi um dia</h3><p>O dia espera por você. Continue de onde parou.</p></section>`;
}

// ---------- apertou agora: cada toque leva à próxima etapa ----------
let C = {};
function tSos() {
  const c = CRISES[C.t], P = PENS[C.p], sair = voltar("agora", 0, "Sair");
  if (!c) return tAgora();
  if (C.e === "nivel") { F = {a:null}; return `<section class="pilha">${sair}<h2>Quanto está apertando?</h2>${C.t === "explodir" ? RAIVA : ""}${niveis("a", null)}<button class="bt sec" data-a="sosComeca">Pular e começar já</button></section>`; }
  if (C.e === "pens") return `<section class="pilha">${sair}<h2>O que sua cabeça está dizendo?</h2><p>Toque na frase mais parecida.</p>${lista("sosPens", c.p.map(k => [k, PENS[k].t]))}<button class="lk" data-a="sosSilencio">Nenhuma dessas, seguir</button></section>`;
  if (C.e === "quebra") return `<section class="pilha">${sair}<p class="mudo">${c.g ? c.n : `"${P.t}"`}</p><h1 style="font-size:clamp(32px,9.5vw,46px);text-transform:none;font-stretch:80%">${P.q}</h1>${lista("sosResp", P.r.map((t, i) => [i, t]))}</section>`;
  if (C.e === "virada") return `<section class="pilha">${sair}<p class="virada">${P.v}</p>${fala(SARGENTO[P.s])}<button class="bt" data-a="sosSilencio">Entrar no silêncio</button>${CVV}</section>`;
  if (C.e === "bom") return `<section class="pilha"><h2>Escolha o pensamento que fica</h2>${lista("sosBom", BONS.map(t => [t, t]))}</section>`;
  if (C.e === "acao") return `<section class="pilha"><h2>E agora, o que você vai fazer?</h2>${lista("sosAcao", c.a.map((t, i) => [i, t]))}</section>`;
  F = {b:null};
  return `<section class="pilha"><h2>${C.a === null ? "Siga com calma" : "E agora, quanto está?"}</h2>${C.a === null ? "" : niveis("b", null)}<p class="virada">${c.a[C.ac]}.</p>${C.t === "explodir" ? "<p>Só volte quando esfriar. Não dirija agora e fique longe de arma.</p>" : ""}<button class="bt" data-a="sosOk">Pronto</button><button class="bt sec" data-a="sosComeca">Fazer mais uma vez</button>${CVV}</section>`;
}
const etapaSos = e => { C.e = e; ir("sos"); const t = e === "quebra" ? PENS[C.p].q : e === "virada" ? PENS[C.p].v : FALAS[e]; if (t) falar(t); };
function cumprida(n) {
  nav.hidden = sos.hidden = true;
  app.innerHTML = `<section class="capa">${ponteiro(D(n).nivel)}<h1 tabindex="-1" id="foco">Dia ${n} cumprido</h1><p style="font-size:19px;margin:16px 0 26px">${n === N ? "Vinte e um. Você foi até o fim." : `Amanhã: ${DIAS[n].t}.`}</p>${n === N ? '<button class="bt" data-a="pdf">Enviar relatório em PDF</button><button class="bt sec" style="margin-top:10px" data-a="ir" data-t="hoje">Fechar</button>' : `<button class="bt" data-a="ir" data-t="hoje">Fechar</button><button class="bt sec" style="margin-top:10px" data-a="cartao" data-n="${n}">Compartilhar</button>`}</section>`;
  scrollTo(0, 0); $("#foco").focus();
}

// ---------- arquivos ----------
function baixar(b, nome) { const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
async function mandar(f, salvo) {
  if (navigator.canShare?.({files:[f]})) { try { await navigator.share({files:[f]}); return; } catch (e) { if (e.name === "AbortError") return; } }
  baixar(f, f.name); avisar(salvo);
}
const bytes = u => Uint8Array.from(atob(u.split(",")[1]), c => c.charCodeAt(0));
const fonte = (g, p, k) => { if ("fontStretch" in g) g.fontStretch = p > 800 ? "extra-condensed" : "normal"; g.font = `${p} ${k}px Archivo, sans-serif`; };
try { ["850 60px Archivo","500 28px Archivo","700 28px Archivo"].forEach(f => document.fonts.load(f)); } catch {}

function cartao(n) { // não leva nível nem nada do que a pessoa marcou
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const g = c.getContext("2d");
  g.fillStyle = "#090A06"; g.fillRect(0, 0, 1080, 1920);
  const t = (s, y, k, cor, p = 850) => { g.fillStyle = cor; do { fonte(g, p, k); k -= 4; } while (g.measureText(s).width > 900 && k > 20); g.fillText(s, 90, y); };
  t("CALMA SOB PRESSÃO", 250, 90, "#E5D4A5"); t(n === N ? "ATÉ O FIM" : "DIA", 720, n === N ? 260 : 150, "#f1e6c6"); t(String(n), 1230, 600, "#C98627");
  for (let i = 0; i < N; i++) { g.fillStyle = i < n ? "#C98627" : "#2a2b20"; g.fillRect(90 + (i%7)*130, 1350 + Math.floor(i/7)*70, 116, 52); }
  t(n === N ? "21 dias cumpridos" : `Faltam ${N-n}`, 1690, 72, "#E5D4A5", 650);
  mandar(new File([bytes(c.toDataURL("image/png"))], `calma-sob-pressao-dia-${n}.png`, {type:"image/png"}), "Imagem salva no aparelho.");
}
// Relatório desenhado em folhas A4; cada folha entra no PDF como imagem
function folhas() {
  const L = 1240, A = 1754, M = 100, W = L - 2*M, l = []; let g, y;
  const nova = () => { const c = document.createElement("canvas"); c.width = L; c.height = A; g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, L, A); l.push(c); y = 130; };
  const cabe = h => { if (y + h > A - 130) nova(); };
  const txt = (s, k = 28, p = 500, cor = "#23241b", x = M, w = W) => {
    fonte(g, p, k); let o = ""; const ls = [];
    for (const t of s.split(" ")) { const j = o ? o + " " + t : t; if (o && g.measureText(j).width > w) { ls.push(o); o = t; } else o = j; }
    ls.push(o); for (const t of ls) { cabe(k); fonte(g, p, k); g.fillStyle = cor; g.fillText(t, x, y); y += k * 1.42; }
  };
  const tit = (s, h = 100) => { cabe(90 + h); y += 34; txt(s.toUpperCase(), 40, 850, "#090A06"); y += 4; };
  const linha = (cols, xs, p = 500) => { cabe(42); fonte(g, p, 26); g.fillStyle = "#23241b"; cols.forEach((c, i) => { g.textAlign = i ? "right" : "left"; g.fillText(c, xs[i], y); }); g.textAlign = "left"; g.fillStyle = "#e2dccb"; g.fillRect(M, y + 13, W, 2); y += 42; };
  const bars = q => q.forEach(([t, v]) => { cabe(38); fonte(g, 500, 26); g.fillStyle = "#23241b"; g.fillText(t, M, y); g.fillStyle = "#C98627"; g.fillRect(M + 270, y - 21, v / q[0][1] * 660, 24); g.fillStyle = "#23241b"; g.fillText(String(v), M + 270 + v / q[0][1] * 660 + 16, y); y += 38; });
  const R = dados(), br = s => s.split("-").reverse().join("/"), fins = Object.values(S.dias).map(d => d.fim).filter(Boolean).sort();
  nova(); g.fillStyle = "#090A06"; g.fillRect(0, 0, L, 250); g.fillStyle = "#C98627"; g.fillRect(0, 250, L, 10);
  fonte(g, 850, 92); g.fillStyle = "#f1e6c6"; g.fillText("CALMA SOB PRESSÃO", M, 140); fonte(g, 500, 30); g.fillStyle = "#E5D4A5"; g.fillText(`Meu relatório · ${br(hoje())} · ${total()} de ${N} dias cumpridos${fins.length ? ` · desde ${br(fins[0])}` : ""}`, M, 198); y = 320;
  tit("Meu plano de pressão"); R.plano.filter(p => p[1]).forEach(([t, v]) => { cabe(90); txt(t, 24, 700, "#9a6312"); txt(v, 32, 600); y += 8; });
  if (!R.plano.some(p => p[1])) txt("O plano se monta com os registros dos próximos dias.");
  if (R.dias.length) {
    tit("Pressão dia a dia, de 0 a 10", 340); const b = y + 220;
    for (const v of [0, 5, 10]) { g.fillStyle = "#e2dccb"; g.fillRect(M + 40, b - v*20, W - 40, 2); fonte(g, 500, 22); g.fillStyle = "#6c6650"; g.fillText(String(v), M, b - v*20 + 8); }
    g.textAlign = "center"; for (let n = 1; n <= N; n++) { const x = M + 50 + (n-1)*47; if (R.dias.includes(n)) { const h = Math.max(4, S.dias[n].nivel*20); g.fillStyle = "#C98627"; g.fillRect(x, b - h, 34, h); } fonte(g, 500, 20); g.fillStyle = "#6c6650"; g.fillText(String(n), x + 17, b + 28); } g.textAlign = "left";
    y = b + 80; txt(`Média: semana 1, ${R.sem[0]} · semana 2, ${R.sem[1]} · semana 3, ${R.sem[2]}`);
    if (R.org.length) { tit("De onde veio", R.org.length * 38); bars(R.org); } if (R.rea.length) { tit("O que eu fiz", R.rea.length * 38); bars(R.rea); }
  }
  if (R.c.length) {
    tit("Quando apertou", 42 + R.tipo.length * 42); const xs = [M, 860, 1000, 1140]; linha(["Momento","Vezes","Antes","Depois"], xs, 700);
    R.tipo.forEach(([k, q]) => linha([CRISES[k].n, String(q.length), media(q.map(x => x.a)), media(q.map(x => x.b))], xs));
    if (R.pen.length) { tit("O que minha cabeça mais disse"); R.pen.slice(0, 3).forEach(([k]) => { cabe(120); txt(`"${PENS[k].t}"`, 30, 700); txt(PENS[k].v); y += 12; }); }
  }
  if (S.retrato[1] && S.retrato[N]) { tit("Dia 1 e dia 21", 42 * 6); const xs = [M, 930, 1140]; linha(["Nos 7 dias antes","Dia 1","Dia 21"], xs, 700); RETRATO.forEach((t, i) => linha([t, FREQ[S.retrato[1][i]], FREQ[S.retrato[N][i]]], xs)); }
  l.forEach((c, i) => { const g = c.getContext("2d"); fonte(g, 500, 21); g.fillStyle = "#6c6650"; g.fillText("Treino de hábito. Não é diagnóstico nem tratamento. Precisa de ajuda? CVV 188 · SAMU 192", M, A - 62); g.textAlign = "right"; g.fillText(`${i+1} de ${l.length}`, L - M, A - 62); });
  return l;
}
function montarPdf(l) {
  const e = new TextEncoder(), P = []; let pos = 0; const off = [];
  const put = x => { const b = typeof x === "string" ? e.encode(x) : x; P.push(b); pos += b.length; }, obj = (n, x) => { off[n] = pos; put(`${n} 0 obj\n`); [].concat(x).forEach(put); put("\nendobj\n"); };
  put("%PDF-1.4\n"); obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${l.length}/Kids[${l.map((_, i) => `${3+i*3} 0 R`).join(" ")}]>>`);
  l.forEach((c, i) => {
    const n = 3 + i*3, j = bytes(c.toDataURL("image/jpeg", .88)), s = "q 595 0 0 842 0 0 cm /I Do Q";
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n+1} 0 R>>>>/Contents ${n+2} 0 R>>`);
    obj(n+1, [`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`, j, "\nendstream"]);
    obj(n+2, `<</Length ${s.length}>>stream\n${s}\nendstream`);
  });
  const x = pos; put(`xref\n0 ${off.length}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer<</Size ${off.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new File(P, "relatorio-calma-sob-pressao.pdf", {type:"application/pdf"});
}
function agenda() {
  const d = new Date(), ini = `${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}T${S.hora.replace(":", "")}00`;
  baixar(new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Calma sob Pressao//PT","BEGIN:VEVENT",`UID:calma-${Date.now()}`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,`DTSTART:${ini}`,"DURATION:PT10M",`RRULE:FREQ=DAILY;COUNT=${Math.max(1, N-total())}`,"SUMMARY:Calma sob Pressão","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Calma sob Pressão","TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n")], {type:"text/calendar"}), "calma-sob-pressao.ics");
  avisar("Abra o arquivo para pôr na agenda.");
}
function importar() {
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
  i.onchange = async () => {
    try {
      const x = JSON.parse(await i.files[0].text()); if (x.app !== CHAVE) throw 0;
      if (S.pronto && !confirm("A cópia vai entrar no lugar do progresso deste aparelho. Continuar?")) return;
      S = limpar(x.dados); salvar(); ir("hoje"); avisar("Progresso recuperado.");
    } catch { avisar("Este arquivo não é uma cópia do Calma sob Pressão."); }
  };
  i.click();
}

// ---------- toques ----------
const A = {
  passoE(n) { passoE = n; desenhar(); scrollTo(0, 0); },
  abrir() { S.pronto = true; if (salvar()) navigator.storage?.persist?.(); ir("agora"); falar(FALAS.abre); },
  entrar() { entrou = true; ir("hoje"); },
  ir(n, b) { ir(b.dataset.t, n); if (tela === "agora") falar(FALAS.abre); },
  rever(n) { entrou = true; ir("hoje", n); },
  marca(_, b) {
    const g = b.dataset.g, v = b.dataset.v;
    b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    if (/^r\d$/.test(g)) F.r[+g[1]] = +v; else F[g] = /^\d+$/.test(v) ? +v : v;
    if (g === "a") { C.a = +v; A.sosComeca(); }
  },
  varios(_, b) { const v = b.dataset.v, on = !F.sel.includes(v); F.sel = on ? [...F.sel, v] : F.sel.filter(x => x !== v); b.setAttribute("aria-pressed", on); },
  estado(n) { entrou = true; sessao(estado(n), () => { D(n).estado = true; depois(n, "Guarde essa calma para o dia."); }, () => ir("hoje", n)); },
  avulso(_, b) { const k = b.dataset.v; sessao(RESP[k] ? respira(k) : k === "presenca" ? presenca(9) : k === "feliz" ? feliz() : silencio(), () => { ir("dias"); avisar("Treino feito."); }, () => ir("dias")); },
  pausar() {
    T.pausa = !T.pausa; const p = T.l[T.i];
    if (T.pausa) { calar(); T.falta = T.ate - Date.now(); const i = $(".roda i"), m = getComputedStyle(i).transform; i.style.transitionDuration = "0s"; i.style.transform = m; }
    else { T.ate = Date.now() + T.falta; escala(p.e, Math.max(.1, T.falta / 1000)); falar(p.t, p.s - T.falta / 1000); }
    $("#pausa").textContent = T.pausa ? "Continuar" : "Pausar";
  },
  pular() { const g = T.l[T.i].g; while (T.i + 1 < T.l.length && T.l[T.i + 1].g === g) T.i++; T.pausa = false; $("#pausa").textContent = "Pausar"; cena(); },
  sairGuia() { const f = T.sair; pararGuia(); f(); },
  som() { S.som = !S.som; if (!S.som) calar(); salvar(); $("#som").textContent = S.som ? "Som ligado" : "Som desligado"; },
  missao(n) { ir("missao", n); },
  missaoOk(n) { const d = D(n), nova = !d.missao; d.sel = F.sel; d.missao = true; depois(n, nova ? "Missão recebida. Agora é com você." : "Salvo."); },
  registro(n) { ir("registro", n); },
  registroOk(n) { if (F.nivel === null) return avisar("Marque de 0 a 10 quanto apertou."); Object.assign(D(n), {nivel:F.nivel, origem:F.origem, reacao:F.reacao, reg:true}); depois(n, "Registro guardado."); },
  retrato(n) { ir("retrato", n); },
  retratoOk(n) { if (RETRATO.some((_, i) => F.r[i] === undefined)) return avisar("Responda as cinco para guardar."); S.retrato[n] = F.r; salvar(); ir("hoje", n); avisar("Retrato guardado."); },
  sos() { ir("agora"); falar(FALAS.abre); },
  sosTipo(_, b) { C = {t:b.dataset.v, a:null, p:"", m:"", ac:0}; etapaSos("nivel"); },
  sosComeca() { const c = CRISES[C.t], f = () => { if (c.p.length === 1) { C.p = c.p[0]; etapaSos("quebra"); } else etapaSos("pens"); }; sessao([...texto("Fale", c.f), ...respira(c.r), ...presenca()], f, f); },
  sosPens(_, b) { C.p = b.dataset.v; etapaSos("quebra"); },
  sosResp() { etapaSos("virada"); },
  sosSilencio() { const f = () => etapaSos("bom"); sessao(silencio([0,2,3,4,5,7]), f, f); },
  sosBom(_, b) { C.m = b.dataset.v; const f = () => etapaSos("acao"); sessao(texto("Pensamento que fica", [["Solte o ar devagar.",5,.3],[C.m,6,.6],["Agora diga em voz baixa, mais uma vez.",6,.8]]), f, f); },
  sosAcao(_, b) { C.ac = +b.dataset.v; etapaSos("fim"); },
  sosOk() { const g = C.a !== null && F.b !== null; if (g) { S.crises.push({t:C.t, a:C.a, b:F.b, q:Date.now(), p:C.p, m:C.m}); salvar(); } ir("agora"); if (g) avisar("Guardado no seu relatório."); },
  cartao, importar,
  pdf() { mandar(montarPdf(folhas()), "PDF salvo. No WhatsApp, toque em anexar e escolha o arquivo."); },
  hora(_, b) { S.hora = b.dataset.v; salvar(); b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); },
  agenda,
  exportar() { baixar(new Blob([JSON.stringify({app:CHAVE, dados:S})], {type:"application/json"}), `calma-sob-pressao-copia-${hoje()}.json`); avisar("Cópia salva."); },
  recomecar() { if (!confirm("Recomeçar do dia 1? O relatório será apagado deste aparelho. Envie o PDF antes, se quiser guardar.")) return; S.dias = {}; S.retrato = {}; S.crises = []; entrou = false; salvar(); ir("hoje"); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) A[b.dataset.a](+b.dataset.n || 0, b); });
let diaAberto = hoje();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (T) acordado();
  else if (S.pronto && ["hoje","agora"].includes(tela) && hoje() !== diaAberto) { diaAberto = hoje(); entrou = false; ir("agora"); }
});
desenhar();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  // Versão nova chegou: recarrega sozinho, mas nunca no meio de uma sessão nem do Apertou agora
  const tinha = !!navigator.serviceWorker.controller; let trocar = false;
  const recarrega = () => { if (trocar && !T && S.pronto && ["hoje","agora"].includes(tela)) { trocar = false; location.reload(); } };
  navigator.serviceWorker.addEventListener("controllerchange", () => { trocar = tinha; recarrega(); });
  document.addEventListener("click", () => setTimeout(recarrega, 600));
  navigator.serviceWorker.register("sw.js", {updateViaCache:"none"}).then(g => document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") g.update().catch(() => {}); })).catch(() => {});
}
