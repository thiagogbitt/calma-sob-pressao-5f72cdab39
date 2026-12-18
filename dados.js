// Calma sob Pressão · conteúdo do aplicativo.
// Histórias tiradas dos livros do Sargento (Até o Fim, Controle sua Mente, Essa História Pode Ser Sua).
// Nada da mentoria entra aqui: é regra do dono. A pessoa nunca escreve, só toca.
const CONFIG = {
  // Pôr true quando os 21 áudios gravados estiverem em audios/dia-01.mp3 até audios/dia-21.mp3
  audios: false,
  linkLivro: "https://thiagogbitt.github.io/livroateofim/",
  versao: "2.3"
};

const SEMANAS = [
  { nome: "O estopim", frase: "Descubra o que acende você, antes de acender." },
  { nome: "A posição", frase: "Aguente firme os primeiros minutos." },
  { nome: "A volta", frase: "Quem você ama não pode ficar com o resto de você." }
];

const ORIGENS = ["Trabalho","Dinheiro","Família","Saúde","Futuro","Outra coisa"];
const REACOES = ["Segurei firme","Explodi","Travei","Engoli calado","Dia tranquilo"];

// Respirações · c = fases [texto, segundos, tamanho do círculo] · v = voltas (cerca de 1 minuto)
const RESP = {
  caixa: { n:"Respiração em caixa", d:"4 puxa, 4 segura, 4 solta, 4 segura.", c:[["Puxe o ar",4,1],["Segure",4,1],["Solte o ar",4,.4],["Segure",4,.4]], v:4 },
  longa: { n:"Respiração 6 por 12", d:"Puxe em 6. Solte pela boca em 12.", c:[["Puxe o ar",6,1],["Solte pela boca, bem devagar",12,.4]], v:4 },
  pausa: { n:"Pausa do sniper", d:"Puxe, solte e fique no silêncio antes do próximo ar.", c:[["Puxe o ar",4,1],["Solte o ar",6,.4],["Silêncio",3,.4]], v:5 },
  curta: { n:"Respiração 4 por 6", d:"Sem prender o ar. Solte mais longo do que puxou.", c:[["Puxe o ar leve, pelo nariz",4,1],["Solte o ar pela boca",6,.4]], v:6 }
};

// Presença: 3 coisas que vê, 2 que ouve, 1 que sente. Depois, uma só de cada, cada vez mais fundo.
// [texto, segundos, tamanho do círculo]
const PRESENCA = [
  ["Olhe em volta. Ache três coisas que você está vendo.",11,.85],
  ["Agora escute. Ache dois sons.",9,.7],
  ["Sinta uma coisa. O pé no chão, a roupa na pele.",8,.56],
  ["Agora estreite. Uma coisa só que você vê. Fique nela.",9,.44],
  ["Um som só. Siga esse som.",9,.34],
  ["Uma sensação só. Fique nela.",9,.25],
  ["Mais fundo. Um detalhe do que você vê.",8,.18],
  ["Agora, um detalhe desse som.",7,.13],
  ["E o peso do seu corpo, onde ele encosta.",8,.1]
];

// Momento feliz: a lembrança vem junto com a respiração (puxa em 5, solta em 7, sem prender o ar).
// Não ensina gesto nem gatilho de memória: isso é da mentoria. [texto, segundos, tamanho do círculo, respiração]
const FELIZ = [
  ["Continue respirando. Lembre do momento mais feliz da sua vida. O primeiro que vier.",10,.4],
  ["Se essa lembrança machucar, troque por outra, mais simples.",6,.4],
  ["Agora, puxe o ar e volte para lá.",5,1,1],
  ["Solte o ar devagar. Veja onde você estava.",7,.4,1],
  ["Puxe o ar. Veja quem estava com você.",5,1,1],
  ["Solte o ar. Ouça as vozes, os sons daquele dia.",7,.4,1],
  ["Puxe o ar. Sinta de novo essa alegria.",5,1,1],
  ["Solte o ar. Deixe a alegria tomar o corpo.",7,.4,1],
  ["Puxe o ar com ela no peito.",5,1,1],
  ["Solte o ar. Essa alegria é sua.",7,.4,1]
];

// Silêncio no caos: limpa o pensamento e fica no intervalo
const SILENCIO = [
  ["Feche os olhos. Agora.",6,.1],
  ["Pensamento vem, pensamento vai. Não siga nenhum.",9,.1],
  ["Solte o ar e largue um por um.",13,.08],
  ["Entre um pensamento e outro existe um espaço vazio. Ache esse espaço.",12,.07],
  ["É o silêncio no caos. É nesse intervalo que o sniper age.",10,.06],
  ["Fique nele. Nada para resolver agora.",15,.06],
  ["Não brigue com o corpo. Ele sabe o que fazer.",12,.06],
  ["Guarde isso. Na próxima, você volta mais rápido.",8,.1]
];

const BONS = ["Eu já passei por coisa difícil.","Uma coisa de cada vez.","Quem eu amo merece a minha calma.","Isso vai passar.","Eu não estou sozinho.","Deus está comigo.","Até o fim."];

// O Sargento sob pressão real
const SARGENTO = {
  mar:"De noite, no mar, eu e meu canga batemos perna quase uma hora e meia sem sair do lugar. Minha cabeça dizia: não vai dar, volta. Respirei fundo e falei baixo: nós vamos atravessar, até o fim. Atravessamos.",
  boato:"Perto da meia-noite, um aluno repetia que iam nos mandar atravessar o mar. Dois pediram para sair ali mesmo. Terminamos perto das duas e fomos liberados para dormir. A travessia só existia na boca dele.",
  erro:"Vi um aluno errar uma sequência simples com o armamento. O olhar dele entregou o desespero. Pediu para sair naquela noite. O erro era pequeno. Quem derrubou foi o desespero.",
  poste:"Eu não pensava em vinte quilômetros com trinta quilos nas costas e quarenta graus. Pensava no próximo poste, na próxima refeição.",
  frente:"Na minha primeira missão, numa favela do Rio, fui na frente para mostrar coragem. Veio o primeiro disparo na nossa direção. Um Cabo me puxou para a parede e disse: \"a frente é minha, Sargento\". Ali entendi que eu não tinha que fazer tudo.",
  pontos:"No curso de Comandos, desmaiei numa descida e levei oito pontos no rosto. Me enfaixaram, devolveram a mochila e ainda tive que fazer cálculo. Eu mal enxergava, mas tinha que pensar. E pensei.",
  choro:"No curso, muitos choravam em silêncio e desabafavam com Deus. Eu mesmo fiz isso. Não há vergonha nisso.",
  mergulho:"No mergulho noturno, o mundo desaparece. Ficam a respiração e a luz fraca da bússola. A cabeça quer subir para conferir. Você confia e segue.",
  calor:"No curso, o calor era insuportável e eu mal conseguia respirar. No meio do caos, percebi que não é a força que leva você além. É respirar fundo, silenciar o barulho e seguir.",
  teste:"Fui para o teste de sniper sem os mesmos equipamentos dos outros. Muitos não passavam. Fui o primeiro aluno da Escola de Sargentos a ser aprovado."
};

// t o que a cabeça diz · q pergunta que abre · r respostas para tocar · v o que fica · s história
const PENS = {
  proposito:{ t:"Fizeram de propósito.", q:"Como você sabe que foi de propósito?", r:["Eu imaginei","A pessoa já me disse","Não tenho certeza"], v:"Mesmo que tenha sido, você não precisa responder agora.", s:"boato" },
  serio:{ t:"Essa pessoa me tira do sério.", q:"Toda vez? Nunca teve um dia em que você segurou?", r:["Já consegui segurar","Quase sempre perco","Depende do meu dia"], v:"Então existe um dia em que você segura, ou dá para criar o primeiro. É esse dia que você está treinando.", s:"calor" },
  barato:{ t:"Não posso deixar barato.", q:"O que aconteceria se você respondesse só amanhã?", r:["Nada grave","Eu ficaria remoendo","Talvez fosse melhor"], v:"Esperar não é perder. Amanhã você ainda pode falar, só que com a cabeça no lugar.", s:"mergulho" },
  respeita:{ t:"Ninguém me respeita.", q:"Ninguém mesmo? Nem uma pessoa?", r:["Tem quem respeite","Uma pessoa, sim","Agora não lembro"], v:"Com raiva, fica difícil lembrar de quem respeita você. Mas se alguém humilha, ameaça ou machuca você, isso é sério. Procure ajuda.", s:"choro" },
  assim:{ t:"Eu sou assim mesmo.", q:"Assim com todo mundo? Com o chefe, com um desconhecido?", r:["Com alguns eu seguro","Só solto em casa","Nunca reparei"], v:"Se com alguém você segura, você sabe segurar. Falta levar isso para dentro de casa. Se alguém em casa tem medo de você, procure um profissional.", s:"calor" },
  consigo:{ t:"Eu não consigo.", q:"O que impede você de fazer só o primeiro pedaço?", r:["Medo de errar","Não sei começar","Cansaço"], v:"Agora o problema tem nome, e com nome ele fica menor. Comece pelo pedaço mais fácil.", s:"pontos" },
  acabou:{ t:"Se eu errar, acabou.", q:"Acabou o quê, exatamente?", r:["Nada sem conserto","Minha imagem","Não sei dizer"], v:"Errar pesa, mas quase sempre tem conserto. Corrija e siga.", s:"erro" },
  tudo:{ t:"Tenho que resolver tudo.", q:"Quem disse que é tudo, e que é só você?", r:["Eu mesmo","Minha família conta comigo","Ninguém disse"], v:"Escolha uma coisa para agora. O resto espera, ou alguém ajuda.", s:"frente" },
  hora:{ t:"Ainda não é a hora certa.", q:"Como você vai saber que a hora chegou?", r:["Nunca vou ter certeza","Quando eu me acalmar","Quando eu souber mais"], v:"A hora perfeita quase nunca aparece. Dez minutos já servem para começar.", s:"poste" },
  errado:{ t:"Vai dar tudo errado.", q:"Tudo? O que pode dar certo, mesmo que pequeno?", r:["Uma parte dá certo","Nem aconteceu ainda","Agora não consigo ver"], v:"Sua cabeça está contando um final que ainda não existe.", s:"boato" },
  estrago:{ t:"Eu sempre estrago tudo.", q:"Sempre? Quando foi a última vez que deu certo?", r:["Esta semana","Faz tempo, mas deu","Não lembro agora"], v:"O erro recente fala mais alto. Ele não conta a sua vida inteira.", s:"erro" },
  pensar:{ t:"O que vão pensar de mim?", q:"Quem, exatamente?", r:["Uma pessoa só","Gente que mal me conhece","Quem me ama"], v:"Com nome, fica menor. E quem ama você quer você bem, não perfeito.", s:"choro" },
  conta:{ t:"Não vou dar conta.", q:"De hoje ou do ano inteiro?", r:["Do ano inteiro","Deste mês","De hoje"], v:"Ninguém carrega o ano num dia só. Olhe só para o próximo passo. Se hoje está demais, chame alguém.", s:"poste" },
  comigo:{ t:"Tem alguma coisa errada comigo.", q:"Você já sentiu isso antes?", r:["Já, e passou","É a primeira vez","Volta sempre"], v:"Aperto e coração acelerado são comuns na pressão. Mas se é a primeira vez, se é forte ou se volta sempre, procure um médico para conferir.", s:"choro" },
  soeu:{ t:"Só eu sinto isso.", q:"Só você? Quem mais pode sentir e não contar?", r:["Muita gente","Alguém da minha casa","Nunca perguntei"], v:"Muita gente sente o mesmo, e quase ninguém fala. Você não está sozinho.", s:"choro" },
  passar:{ t:"Isso não vai passar.", q:"Das outras vezes, quanto tempo durou?", r:["Minutos","Horas","Dias"], v:"A onda sobe e desce. Se ela leva dias para descer, procure um profissional. Pedir ajuda faz parte.", s:"mar" },
  nervoso:{ t:"Vão perceber que estou nervoso.", q:"E se perceberem, o que muda?", r:["Quase nada","Vou ter vergonha","Talvez entendam"], v:"Dá para estar nervoso e fazer bem feito. Fique presente no que está na sua frente.", s:"pontos" },
  travarei:{ t:"Vou travar na hora.", q:"Já teve uma vez em que você não travou?", r:["Já","Poucas","Não lembro"], v:"Se travar, solte o ar e diga a próxima frase. Só a próxima.", s:"mergulho" },
  pronto:{ t:"Não estou pronto.", q:"Pronto comparado com quem?", r:["Com quem eu admiro","Com uma ideia minha","Não sei"], v:"Quem você admira também começou sem estar pronto. Vá com o que você tem.", s:"teste" },
  funciona:{ t:"Isso não funciona comigo.", q:"Não funcionou nenhuma vez, ou ainda não deu tempo?", r:["Não dei tempo","Melhorou um pouco","Não mudou nada"], v:"No começo é estranho mesmo. Treine mais alguns dias. Se nada mudar, procure um profissional.", s:"mergulho" }
};

// O que está incomodando: pressões e dúvidas. É a primeira tela do aplicativo e o botão Apertou agora · cada problema tem a sua respiração (r), a sua fala (f) e os seus pensamentos (p)
const CRISES = {
  explodir: { n:"Vou explodir", d:"Raiva subindo, vontade de responder.", r:"longa",
    f:[["Saia de perto agora. Vá para outro lugar.",6],["Diga em voz alta: agora não, eu vou respirar.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["proposito","serio","barato","respeita","assim","funciona"],
    a:["Vou ficar longe até esfriar","Vou responder só amanhã","Vou falar mais baixo e mais devagar"] },
  travar: { n:"Travei", d:"Não consigo decidir nem começar.", r:"caixa",
    f:[["De pé. Se não der, endireite as costas.",5],["Diga em voz alta: eu vou dar um passo.",7],["Todo mundo trava. Quem treina sai mais rápido.",6]],
    p:["consigo","acabou","tudo","hora","funciona"],
    a:["Vou fazer só dez minutos","Vou escolher a menor parte","Vou pedir ajuda a alguém"] },
  remoer: { n:"A cabeça não desliga", d:"O mesmo problema rodando sem parar.", r:"pausa",
    f:[["Largue o que está na sua mão.",5],["Diga em voz alta: agora eu vou fazer silêncio.",7],["A cabeça aumenta o problema. Não vá atrás dela.",6]],
    p:["errado","estrago","pensar","conta","funciona"],
    a:["Vou cuidar disso amanhã cedo","Vou deixar o celular longe","Vou voltar para quem está comigo"] },
  aperto: { n:"Peito apertado", d:"Ansiedade, coração acelerado.", r:"curta",
    f:[["Procure um lugar e sente. Os dois pés no chão.",6],["Diga em voz alta: eu vou respirar devagar.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["comigo","soeu","passar","conta","funciona"],
    a:["Vou ligar para alguém de confiança","Vou beber água e ficar sentado","Vou marcar um médico para conferir"] },
  decidir: { n:"Vou falar ou decidir sob pressão", d:"Reunião, conversa difícil, cobrança.", r:"caixa",
    f:[["Ponha os dois pés firmes no chão.",5],["Diga em voz alta: eu vou com calma.",7],["Tensão é sinal de que importa. Siga firme.",5]],
    p:["nervoso","travarei","pronto","acabou","funciona"],
    a:["Vou falar devagar","Vou ouvir antes de responder","Vou pedir um tempo para pensar"] },
  muita: { n:"Muita coisa ao mesmo tempo", d:"Trabalho, casa e conta cobrando juntos.", r:"caixa",
    f:[["Pare. Nada disso se resolve neste minuto.",7],["Diga em voz alta: uma coisa de cada vez.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["tudo","conta","consigo","hora","funciona"],
    a:["Vou escolher uma coisa só","Vou deixar o resto para amanhã","Vou pedir ajuda a alguém"] },
  dinheiro: { n:"Dinheiro apertando", d:"Conta, dívida, medo de faltar.", r:"pausa",
    f:[["Largue o celular. Agora você não vai fazer conta.",6],["Diga em voz alta: eu vou respirar devagar.",7],["A cabeça aumenta o problema. Não vá atrás dela.",6]],
    p:["errado","conta","tudo","pensar","funciona"],
    a:["Vou ver as contas amanhã, com calma","Vou conversar com alguém de confiança","Não vou fazer dívida no aperto"] },
  // Dúvidas: um pensamento só, então a condução vai direto para a pergunta
  dvConta: { g:"duvida", n:"Será que eu dou conta?", d:"Parece maior do que você.", r:"caixa",
    f:[["Quem leva a missão a sério também duvida.",6],["Diga em voz alta: eu vou com calma.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["conta"],
    a:["Vou fazer só o próximo passo","Vou pedir ajuda a alguém","Vou descansar um pouco antes"] },
  dvErrado: { g:"duvida", n:"E se der tudo errado?", d:"A cabeça já contou o pior final.", r:"pausa",
    f:[["Sua cabeça está tentando adivinhar o futuro. Volte para cá.",7],["Diga em voz alta: eu vou com calma.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["errado"],
    a:["Vou cuidar só do que depende de mim","Vou voltar para o que estou fazendo","Vou conversar com alguém de confiança"] },
  dvPensar: { g:"duvida", n:"O que vão pensar de mim?", d:"Medo de ser julgado.", r:"caixa",
    f:[["Saia da cabeça dos outros. Volte para a sua.",6],["Diga em voz alta: eu vou com calma.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["pensar"],
    a:["Vou fazer assim mesmo","Vou ouvir só quem quer o meu bem","Vou largar o celular um pouco"] },
  dvPronto: { g:"duvida", n:"Será que estou pronto?", d:"Falta coragem para começar.", r:"caixa",
    f:[["Ninguém começa pronto. Fica pronto fazendo.",6],["Diga em voz alta: eu vou com calma.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["pronto"],
    a:["Vou com o que eu tenho","Vou treinar uma vez antes","Vou pedir ajuda a quem já fez"] },
  dvHora: { g:"duvida", n:"Será que é a hora certa?", d:"Uma decisão que não sai do lugar.", r:"pausa",
    f:[["Não decida agora. Primeiro, limpe a cabeça.",7],["Diga em voz alta: eu vou com calma.",7],["Todo mundo sente. Quem treina controla.",6]],
    p:["hora"],
    a:["Vou começar por dez minutos","Vou decidir depois de dormir","Vou ouvir alguém de confiança"] }
};

// Falas das telas, entre uma sessão e outra (áudio em voz.js)
const FALAS = {
  abre:"O que está incomodando você agora? Toque, e eu conduzo você.",
  nivel:"Quanto está apertando? Marque de zero a dez.",
  pens:"O que sua cabeça está dizendo? Toque na frase mais parecida.",
  bom:"Agora, escolha o pensamento que fica.",
  acao:"E agora, o que você vai fazer?"
};

// t título · r respiração do dia · h história · m missão · p pergunta · o opções para tocar (pode mais de uma)
const DIAS = [
 {t:"A voz do limite", r:"caixa",
  h:"No curso de Comandos, o calor era insuportável e eu mal conseguia respirar. O instrutor queria mais, sempre mais. Quando a cabeça diz que não dá, você pode obedecer, pode brigar com ela ou pode conduzir. Eu escolhi conduzir. Não por ser mais forte que os outros. Porque entendi onde era a batalha.",
  m:"Lembre da última vez em que você perdeu a cabeça. Volte só aos cinco minutos antes.",
  p:"O que estava acontecendo antes?", o:["Eu estava cansado","Eu estava com pressa","Alguém me cobrou","Eu estava no celular","Falaram de dinheiro","Alguém levantou a voz"]},
 {t:"Três, dois, um", r:"longa",
  h:"Como sniper, a gente treinava presença. Três coisas que eu vejo, duas que eu ouço, uma que eu sinto. Depois, uma só de cada, cada vez mais fundo. A cabeça sai do barulho e volta para onde o corpo está.",
  m:"Faça o três, dois, um em três momentos de hoje: no almoço, no trânsito parado e antes de dormir.",
  p:"Onde a pressão aparece no seu corpo?", o:["Maxilar","Ombros","Peito","Barriga","Mãos","Cabeça"]},
 {t:"Todo mundo quebra cansado", r:"caixa",
  h:"No começo do curso, os mais fortes sobravam. Corriam mais, nadavam melhor. Bastou uma semana. O desgaste igualou todo mundo. Homem bom, sem dormir e sem comer, vira outro.",
  m:"Antes de qualquer conversa difícil hoje, confira: dormi? comi? parei um pouco? Se faltar alguma, resolva primeiro ou deixe a conversa para depois.",
  p:"O que costuma faltar quando você explode?", o:["Sono","Comida","Pausa","Silêncio","Alguém para conversar"]},
 {t:"A travessia que não existia", r:"pausa",
  h:"Perto da meia-noite, antes de uma orientação no escuro, um aluno repetia que depois nos mandariam atravessar o mar. Falou tanto que dois pediram para sair ali mesmo. Terminamos perto das duas da manhã e fomos liberados para o alojamento. A travessia só existia na boca dele.",
  m:"Pense na preocupação que mais roda na sua cabeça. Ela já aconteceu, ou é a sua cabeça adiantando o final?",
  p:"Sobre o que é essa preocupação?", o:["Dinheiro","Trabalho","Saúde","Família","O que vão pensar","O futuro"]},
 {t:"O sentinela", r:"longa",
  h:"No quartel, o sentinela vigia o perímetro e barra a ameaça antes que ela entre. No curso, quando um colega dizia \"acho que não vou aguentar\", eu filtrava na hora. Se entrasse, virava meu. Mas filtrar desânimo é uma coisa. Se alguém pede socorro, pare e escute.",
  m:"Silencie hoje duas coisas que enchem a sua cabeça antes do meio-dia.",
  p:"O que você barrou?", o:["Grupo de mensagem","Notícia","Rede social","E-mail","Conversa pesada","Ainda nada"]},
 {t:"A política na mesa", r:"caixa",
  h:"Eu e meu pai gostávamos de discutir política. Com o tempo, o churrasco foi ficando pesado e a pescaria também. Um dia vi o cansaço no rosto dele e mudamos o combinado. A casa voltou a ter riso.",
  m:"Escolha um assunto que sempre termina mal na sua casa. Quando ele aparecer hoje, diga com calma: \"não quero gastar a nossa noite com isso\". E puxe outro.",
  p:"Que assunto rouba a paz da sua casa?", o:["Dinheiro","Política","Filhos","Parentes","Tarefas de casa","Celular"]},
 {t:"Conferência da semana 1", r:"pausa",
  h:"Antes de cada missão, um especialista conferia a munição, outro os coletes, outro os rádios, outro os torniquetes. Cada um tinha a sua parte para conferir. Hoje você confere a sua.",
  m:"Abra o Relatório. Veja de onde veio a maior parte da sua pressão e como você mais reagiu.",
  p:"Quando você mais perde a cabeça?", o:["De manhã, na correria","No trabalho","Ao chegar em casa","À noite","No trânsito","No fim de semana"]},

 {t:"O erro não derrubou ninguém", r:"longa",
  h:"Num cerimonial, vi um aluno errar uma sequência simples de desmontagem de armamento. O olhar dele entregou o desespero. Em minutos foi isolado e cobrado. Pediu desligamento naquela noite. O erro era pequeno. Quem derrubou foi o desespero.",
  m:"Quando errar algo hoje, por menor que seja, faça só duas coisas: corrija e siga. Sem se xingar, sem procurar culpado.",
  p:"O que você costuma fazer quando erra?", o:["Me xingo por dentro","Procuro culpado","Escondo","Corrijo e sigo","Fico remoendo"]},
 {t:"O próximo poste", r:"caixa",
  h:"Durante o curso, eu não pensava em vinte quilômetros com trinta quilos nas costas e quarenta graus. Eu pensava no próximo poste, na próxima refeição. Um de cada vez, o caminho foi ficando para trás.",
  m:"Pegue o problema que mais pesa. Corte até sobrar um pedaço de dez minutos. Faça esse pedaço e pare.",
  p:"O que você fez nos dez minutos?", o:["Uma ligação","Uma conta","Uma mensagem","Uma arrumação","Uma conversa","Ainda vou fazer"]},
 {t:"Silêncio no caos", r:"pausa",
  h:"No meio do caos do curso, percebi que não é a força que leva você além. É respirar fundo, silenciar o barulho e seguir. O sniper procura o intervalo entre uma respiração e outra. Ali a cabeça para de atrapalhar, e o treino faz o que tem que ser feito.",
  m:"Repita o silêncio no caos mais uma vez hoje, no meio de um lugar barulhento. Não precisa acabar com o barulho de fora.",
  p:"O que apareceu no seu silêncio?", o:["Calma","Sono","Pensamento sem parar","Vontade de chorar","Nada","Um pouco de paz"]},
 {t:"Dois dias", r:"longa",
  h:"Decisão tomada no calor cobra caro, até quando a notícia é boa. O meu conselho: receba, deixe o primeiro dia passar e só responda no dia seguinte, se a paz continuar.",
  m:"Escolha hoje o que você só vai responder depois de dormir. A regra começa agora.",
  p:"O que só se responde depois de dormir?", o:["Mensagem que me irritou","Compra grande","Cobrança do trabalho","Briga de família","Proposta nova"]},
 {t:"A luz da bússola", r:"caixa",
  h:"No mergulho de combate à noite, o mundo some. Ficam a respiração e a luz fraca da bússola. A cabeça pede para subir e conferir se está tudo certo. O mergulhador confia na conta e segue.",
  m:"Escolha uma coisa que você confere o tempo todo. Hoje, olhe só duas vezes. Fora delas, confie e siga.",
  p:"O que você confere demais?", o:["Banco","Mensagens","E-mail do chefe","Rede social","Notícia","Onde alguém está"]},
 {t:"Uma hora e meia no mesmo lugar", r:"pausa",
  h:"No meio de uma travessia de oito horas no mar, eu e meu canga, o companheiro preso a mim pela linha de vida, ficamos quase uma hora e meia batendo perna sem sair do ponto. A correnteza puxava para as pedras. Respirei fundo e falei baixo: nós vamos atravessar.",
  m:"Escolha a sua frase para os dias de correnteza. Diga em voz baixa na próxima vez que nada parecer andar.",
  p:"Qual é a sua frase?", o:["Eu vou atravessar","Até o fim","Só mais um passo","Isso vai passar","Deus está comigo"]},
 {t:"Conferência da semana 2", r:"longa",
  h:"No mesmo curso em que desmaiei e levei oito pontos no rosto, aprendi que dor nenhuma é eterna. Lá no dia 1, você abriu este aplicativo por um motivo. Vá conferir como ele está hoje.",
  m:"Abra o Relatório e compare as duas semanas.",
  p:"O que mais ajudou até aqui?", o:["A respiração","O três, dois, um","O silêncio","A pergunta no pensamento","Falar em voz alta","Ainda estou descobrindo"]},

 {t:"A mochila na porta", r:"longa",
  h:"No curso, cada um levava nas costas o equipamento, a comida e o próprio conforto. Em casa, dá para largar a mochila na porta. Muita gente entra na sala ainda carregando o chefe, o banco e o trânsito, e descarrega em quem veio dar oi.",
  m:"Antes de entrar em casa, pare dois minutos. No carro já estacionado, no portão, na escada. Solte o ar devagar e só então entre. Trabalha em casa? Faça isso entre a última tarefa e a sala.",
  p:"O que você deixou na porta hoje?", o:["O chefe","O dinheiro","O trânsito","Uma mensagem","O cansaço","Ainda não consegui"]},
 {t:"A conversa na sala", r:"caixa",
  h:"Quando decidi sair do Exército, sentei com minha esposa e meus pais e falei dos meus medos. Meu pai ouviu em silêncio e disse: filho, você vai ter sucesso onde você for. Chorei ali mesmo.",
  m:"Conte a alguém que quer o seu bem uma pressão que você vem carregando sozinho. Comece assim: \"não precisa resolver, só quero que você saiba\".",
  p:"Com quem você falou?", o:["Esposa ou marido","Pai ou mãe","Irmão ou irmã","Amigo","Líder da igreja","Ainda não falei"]},
 {t:"O peso dos outros", r:"pausa",
  h:"Quando você paga a dívida de alguém, a pessoa respira, mas continua sem saber cuidar do dinheiro. Quem carrega a mochila do outro o tempo todo cansa os dois.",
  m:"Escolha um peso que é de outra pessoa e devolva com respeito: uma conversa, um prazo ou um não. Se você tem medo da reação dessa pessoa, não faça isso sozinho: veja Ajuda e limites.",
  p:"Que peso você devolveu?", o:["Uma dívida","Uma tarefa do trabalho","Um problema de parente","Uma culpa que não é minha","Ainda nenhum"]},
 {t:"O canga", r:"longa",
  h:"Canga é o companheiro preso a você pela linha de vida. No mar, se um para, o outro sente. Ninguém atravessa achando que pedir ajuda é vergonha.",
  m:"Escolha o seu canga para os dias ruins. Combine uma palavra com essa pessoa. Quando ela ouvir a palavra, ela vem.",
  p:"Quem é o seu canga?", o:["Esposa ou marido","Pai ou mãe","Irmão ou irmã","Amigo","Líder da igreja","Psicólogo","Ainda não tenho"]},
 {t:"Ainda dá tempo", r:"caixa",
  h:"Escrevi no meu livro que o tempo é a única moeda que a gente não consegue poupar nem recuperar. O que seus filhos vão contar sobre você? Do dia em que você gritou ou do dia em que você voltou e pediu desculpa?",
  m:"Peça perdão a uma pessoa que pegou o pior de você. Diga o que fez, sem \"mas\" e sem explicar. Se ela não quiser conversar, respeite. Se houve agressão, ameaça ou medida protetiva, não procure a pessoa: busque ajuda profissional.",
  p:"A quem você pediu perdão?", o:["Esposa ou marido","Filho ou filha","Pai ou mãe","Amigo","Colega","A mim mesmo","Ainda não pedi"]},
 {t:"Descanso", r:"pausa",
  h:"Em situação limite, nem sempre o plano ensaiado funcionava. O que me manteve firme foi falar com Deus como se fala com um amigo. Está em Mateus 11:28: \"Venham a mim, todos os que estão cansados e sobrecarregados, e eu lhes darei descanso.\"",
  m:"Fique cinco minutos em silêncio, sem celular. Se você tem fé, fale com Deus do seu jeito e depois escute. Se não tem, só descanse.",
  p:"O que você precisa largar?", o:["O controle de tudo","Uma mágoa","Uma culpa","A pressa","O medo do futuro"]},
 {t:"Até o fim", r:"caixa",
  h:"Depois das oito horas de mar, ainda faltava um quilômetro por baixo d'água. Fomos. Você chegou ao dia 21. A pressão vai voltar, porque ela sempre volta. Agora você sabe onde fica o seu silêncio.",
  m:"Abra o Relatório. O seu plano já está montado com o que você marcou. Mande o PDF no WhatsApp para você e para o seu canga.",
  p:"Quem você quer ser na próxima vez que apertar?", o:["Quem respira antes","Quem fala baixo","Quem volta e pede desculpa","Quem pede ajuda","Quem fica presente"]}
];

// Retrato: dias 1 e 21. Não é teste clínico.
const RETRATO = [
 "Perdi a paciência com alguém que eu amo.",
 "Fiquei remoendo problema na hora de dormir.",
 "Respondi no impulso e me arrependi.",
 "Travei ou adiei uma conversa difícil.",
 "Estive em casa com a cabeça em outro lugar."
];
const FREQ = ["Nunca","Um dia","Alguns dias","Quase todo dia"];

if (typeof module !== "undefined") module.exports = {DIAS, SEMANAS, RESP, PRESENCA, SILENCIO, BONS, SARGENTO, PENS, CRISES, FALAS, RETRATO, FREQ, ORIGENS, REACOES};
