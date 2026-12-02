/* Dados da aba Formulário: linha do tempo, Perguntas Flash e campos do sistema.
   Os textos oficiais (perguntas e limites) seguem o formulário do Sistema Centelha AL.
   Nenhum dado de projeto fica aqui: as respostas ficam só no navegador de quem usa. */

/* ===== Seção 1: linha do tempo e atividades ===== */
export const TL = [
  {
    id: "d1", wd: "Qua", date: "02/12", iso: "2026-12-02", title: "Escrever o rascunho",
    tasks: [
      ["tl_a1", "Responder as 20 Perguntas Flash, de uma a duas frases cada. Rascunho rápido, sem se preocupar com o limite.", "", "sugestao"],
      ["tl_a2", "Montar e revisar os campos de Solução, Impacto e Mercado a partir das respostas.", "4.2.2 a-e", "edital"],
      ["tl_a3", "Escolher as seleções: estágio atual e pretendido, impacto socioambiental, modelo de negócio e maturidade.", "4.2.2 b-d, f", "edital"],
      ["tl_a4", "Fechar a equipe (até 5 pessoas), conferir o cadastro de todos no Sistema e pedir a declaração individual assinada de cada um.", "3.3.2, 3.4", "edital"],
      ["tl_a5", "Escrever o roteiro do vídeo pitch de até 3 minutos.", "4.2.2 l", "edital"]
    ]
  },
  {
    id: "d2", wd: "Qui", date: "03/12", iso: "2026-12-03", title: "Fechar o que pesa na nota",
    tasks: [
      ["tl_b1", "Cronograma físico: etapas, atividades, indicadores e datas dos 12 meses.", "4.2.2 g", "edital"],
      ["tl_b2", "Orçamento: itens de custeio e capital, subvenção até R$ 80.000 e contrapartida de pelo menos 5%.", "4.2.2 h, 5.4", "edital"],
      ["tl_b3", "Montar Gestão, Domínio da tecnologia, Constituição da equipe e Resumo (500 caracteres).", "4.2.2 f, i-k", "edital"],
      ["tl_b4", "Gravar o vídeo pitch e publicar no YouTube (Não Listado ou Público) ou no Vimeo, sem link privado.", "4.2.2 l", "edital"],
      ["tl_b5", "Preparar o PDF de evidências do estágio (até 5 MB) e, se quiser, o pitch deck e o logo.", "4.2.2 b, m", "edital"],
      ["tl_b6", "Responder a aba Histórico: o CNPJ já existe ou será constituído depois da aprovação.", "4.8", "edital"]
    ]
  },
  {
    id: "d3", wd: "Sex", date: "04/12", iso: "2026-12-04", title: "Revisar e enviar", last: true,
    tasks: [
      ["tl_c1", "Revisão final: limites de caracteres, números, nomes e links do vídeo e dos PDFs.", "", "sugestao"],
      ["tl_c2", "Conferir cada aba do sistema e salvar. Rascunho não conta como enviado.", "4.5.4", "edital"],
      ["tl_c3", "Enviar pelo Sistema Centelha até 15h, deixando três horas de margem para falhas do sistema.", "4.6, 4.6.2", "edital"],
      ["tl_c4", "Conferir o e-mail automático de confirmação da submissão e guardar uma cópia.", "4.5.1", "edital"],
      ["tl_c5", "Último limite oficial: 18h de 04/12/2026, horário de Brasília. Depois disso o sistema não recebe.", "4.6", "edital"]
    ]
  }
];

/* ===== Seção 2: Perguntas Flash ===== */
export const FLASH_GROUPS = [
  { t: "Quem e por quê", ids: ["F1", "F2", "F3"] },
  { t: "A solução", ids: ["F4", "F5", "F6", "F7"] },
  { t: "Como tornar real", ids: ["F8", "F9", "F10", "F11", "F12"] },
  { t: "Mercado e dinheiro", ids: ["F13", "F14", "F15"] },
  { t: "Impacto, gestão e equipe", ids: ["F16", "F17", "F18", "F19", "F20"] }
];

/* num: true pede um número ou fonte na resposta */
export const FLASH = {
  F1: { n: 1, q: "Para quem o seu público é interessante? Quem compra e quem usa?", dica: "Se quem paga não é quem usa, escreva os dois. Seja específico: um perfil, não “todo mundo”." },
  F2: { n: 2, q: "Que problema essa pessoa ou empresa tem hoje e como ela o resolve sem a sua solução?", dica: "Descreva a dor do ponto de vista do cliente e o que ela custa em tempo, dinheiro ou risco." },
  F3: { n: 3, q: "Qual é o objetivo da solução, em uma frase?", dica: "Complete: “Nossa solução permite que [público] consiga [resultado] sem [dor].”" },
  F4: { n: 4, q: "Como funciona? Conte em 3 passos o que acontece na prática.", dica: "Pense no caminho do cliente: o que ele faz, o que a solução faz, o que ele recebe." },
  F5: { n: 5, q: "O que nela é novo ou diferente de tudo que já existe?", dica: "Novidade técnica, de processo ou de modelo. Se não for nova no mundo, diga o que é novo para o seu mercado." },
  F6: { n: 6, q: "Por que o cliente escolheria a sua solução e não a alternativa atual ou um concorrente?", dica: "Compare com algo concreto: planilha, serviço manual, outro produto. Uma frase por diferença." },
  F7: { n: 7, q: "Qual ganho concreto o cliente tem? Tempo, dinheiro, resultado.", num: true, dica: "Se tiver um número de teste ou piloto, use. Se não tiver, escreva a estimativa e diga que é estimativa." },
  F8: { n: 8, q: "Em que ponto você está hoje e que prova já tem? Teste, protótipo, conversas, vendas.", dica: "Prova é o que alguém de fora consegue ver. Use isto como roteiro do PDF de evidências." },
  F9: { n: 9, q: "Onde a solução estará ao fim de 12 meses e o que mostra que chegou lá?", num: true, dica: "Diga o estágio e dois ou três marcos que dá para conferir, como número de clientes ou versão em uso." },
  F10: { n: 10, q: "Quais recursos técnicos são precisos para tornar a ideia real? Dados, infraestrutura, ferramentas, equipamentos.", dica: "Liste o que precisa comprar, contratar ou conseguir acesso. Isso vira linhas do orçamento." },
  F11: { n: 11, q: "Quais tipos de profissionais de tecnologia são precisos e em que etapa? Ex.: desenvolvimento, dados, design.", dica: "Diga quem já tem na equipe e o que ainda falta. Quem falta pode virar item de serviço de terceiros." },
  F12: { n: 12, q: "Que pesquisas, testes ou certificações precisam acontecer antes de vender?", dica: "Se não há certificação exigida, escreva isso. Se há teste com usuários, diga quantos e como." },
  F13: { n: 13, q: "Qual o tamanho do mercado e por onde você começa? Cidade, estado, país.", num: true, dica: "Use número com fonte e ano. Prefira um recorte realista de entrada a um mercado inflado." },
  F14: { n: 14, q: "Quem já atende essa dor e por quais canais você vai vender?", dica: "Cite dois ou três concorrentes ou substitutos e os canais: venda direta, parceiros, redes, indicação." },
  F15: { n: 15, q: "Como o negócio ganha dinheiro e quanto cobra?", num: true, dica: "Diga o modelo (mensalidade, taxa, assinatura, venda única) e o preço inicial." },
  F16: { n: 16, q: "Que desafio social ou ambiental a solução ajuda a resolver? Que dado mostra o tamanho dele?", num: true, dica: "Se o impacto não é o foco, diga quais ações geram impacto positivo mesmo assim." },
  F17: { n: 17, q: "Que impactos negativos a operação pode causar e como você vai evitá-los?", dica: "Pense em dados pessoais, consumo de energia, descarte, exclusão de quem não tem acesso." },
  F18: { n: 18, q: "Quais métricas e ferramentas vão acompanhar o desempenho do negócio?", dica: "Duas ou três métricas (clientes, receita, uso) e a ferramenta de cada uma." },
  F19: { n: 19, q: "Quem está na equipe, o que cada pessoa faz e o que domina?", dica: "Em ordem de importância para o negócio. Serve também para as atividades de cada membro no sistema." },
  F20: { n: 20, q: "Que conhecimento-chave ou parceria é indispensável? Universidade, empresa, laboratório.", dica: "Diga o que já está firmado e o que ainda é intenção. Não apresente intenção como parceria fechada." }
};
export const FLASH_MAX = 240;

/* ===== Seção 2: campos do sistema, por aba ===== */
const EST = [
  ["ideia", "Ideia", "Ainda é uma ideia, sem experimento ou validação."],
  ["prototipo", "Protótipo testado", "Experimentos internos mostraram consistência."],
  ["beta", "Protótipo beta", "Testado em ambiente controlado com usuários reais ou potenciais, ainda não lançado."],
  ["mvp", "MVP", "Produto mínimo viável de alta fidelidade, em validação inicial com clientes."],
  ["pioneira", "Comercialização pioneira", "Solução final no mercado, com algumas vendas e busca por um lote pioneiro."]
];
const MAT = [
  ["nicho", "Identificação do nicho de mercado", "Abrangência e foco definidos em um nicho potencial."],
  ["requisitos", "Identificação dos requisitos do cliente", "O público-alvo foi consultado e as necessidades constatadas."],
  ["apresentacao", "Apresentação ao primeiro cliente", "Uma primeira versão já foi apresentada."],
  ["negociacao", "Negociação da primeira venda", "Negociação com o primeiro cliente em andamento."],
  ["validacao", "Aplicação ou validação no cliente", "O produto foi aplicado e validado junto ao cliente."],
  ["venda", "Primeira venda", "Primeiro pedido, entrega e recebimento."]
];

export const SYS = [
  {
    k: "solucao", n: 1, t: "Solução",
    items: [
      { id: "solucaoDesc", type: "text", t: "Descrição da solução", q: "Qual é a solução desenvolvida?", hint: "Destaque a) aspectos inovadores, b) características e funcionalidades, c) diferenciais competitivos e d) benefícios aos clientes.", limit: 1500, from: [["F3", "objetivo"], ["F5", "a) inovação"], ["F4", "b) funcionamento"], ["F6", "c) diferenciais"], ["F7", "d) benefícios"]] },
      { id: "produtoEstagio", type: "select", t: "Estágio atual de desenvolvimento", q: "Em que estágio a solução se encontra atualmente?", opts: EST, from: [["F8", "estágio e provas"]] },
      { id: "evidencia", type: "note", t: "Evidências do estágio (PDF)", text: "Anexe um PDF de até 5 MB com testes e ensaios, imagens de protótipo ou provas de conceito. Use a sua resposta F8 como roteiro do que mostrar.", from: [["F8", "estágio e provas"]] },
      { id: "produtoEstagioPret", type: "select", t: "Estágio pretendido ao fim de 12 meses", q: "Que estágio a solução deve atingir ao final do período de acompanhamento?", opts: EST, from: [["F9", "meta de 12 meses"]] },
      { id: "produtoPlano", type: "text", t: "Estratégia de desenvolvimento", q: "Como você pretende desenvolver a solução para atingir o estágio planejado?", hint: "Destaque a) recursos necessários, b) estratégia de produção, c) pesquisas necessárias e como serão feitas, d) processos de certificação.", limit: 1500, from: [["F9", "meta"], ["F10", "a) recursos"], ["F11", "b) profissionais"], ["F12", "c-d) pesquisas e certificações"]] }
    ]
  },
  {
    k: "impacto", n: 2, t: "Impacto",
    items: [
      { id: "impactoTipo", type: "select", t: "Impacto socioambiental", q: "Em relação ao potencial de impacto socioambiental positivo, selecione uma opção.", opts: [
        ["principal", "O objetivo principal é resolver um desafio socioambiental", ""],
        ["algumas", "O objetivo principal é outro, mas algumas ações geram impacto positivo", ""],
        ["nenhum", "Não é o objetivo principal e não há ações previstas de impacto positivo", ""]
      ], from: [["F16", "impacto positivo"]] },
      { id: "impactoDesafio", type: "text", t: "Desafio socioambiental", q: "Qual o desafio socioambiental que a solução se propõe a resolver e os impactos positivos gerados?", hint: "Descreva a) o problema socioambiental e b) os impactos positivos. Traga dados que contextualizem e as causas.", limit: 1500, from: [["F16", "desafio e dados"], ["F2", "causas do problema"]] },
      { id: "impactoRiscos", type: "text", t: "Riscos socioambientais", q: "Quais os potenciais impactos negativos da operação e como evitá-los ou mitigá-los?", hint: "Descreva os riscos da operação e a estratégia para cada um.", limit: 1500, from: [["F17", "riscos e mitigação"]] }
    ]
  },
  {
    k: "mercado", n: 3, t: "Mercado",
    items: [
      { id: "mercadoDesc", type: "text", t: "Descrição do mercado", q: "Qual mercado a solução ou negócio pretende atingir?", hint: "Destaque a) tamanho e abrangência, b) tendências, c) estudos ou testes de mercado, d) concorrentes, e) canais de venda.", limit: 1500, from: [["F13", "a-b) tamanho e tendência"], ["F8", "c) testes realizados"], ["F14", "d-e) concorrentes e canais"]] },
      { id: "mercadoSegmento", type: "text", t: "Segmento de clientes", q: "Qual o público-alvo da solução ou negócio?", hint: "Descreva a) o nicho, b) necessidades e desejos, c) quem são os clientes em potencial.", limit: 1500, from: [["F1", "a) nicho e clientes"], ["F2", "b) necessidades"], ["F7", "ganho percebido"]] },
      { id: "mercadoModelo", type: "select", t: "Modelo de negócio", q: "Considere o principal cliente da solução e selecione.", opts: [
        ["B2B", "B2B", "Venda para outras empresas"],
        ["B2B2C", "B2B2C", "Venda para empresas e consumidor"],
        ["B2B2G", "B2B2G", "Venda para empresas e governo"],
        ["B2C", "B2C", "Venda para o consumidor"],
        ["B2C2B", "B2C2B", "Venda para o consumidor e empresas"],
        ["B2C2G", "B2C2G", "Venda para o consumidor e governo"],
        ["B2G", "B2G", "Venda para o governo"],
        ["B2G2B", "B2G2B", "Venda para o governo e empresas"],
        ["B2G2C", "B2G2C", "Venda para o governo e consumidor"]
      ], from: [["F1", "quem compra"]] },
      { id: "mercadoMonetizacao", type: "text", t: "Monetização", q: "De que forma a solução será monetizada?", hint: "Diga como o cliente paga, o preço, como o público vai conhecer a solução e a escalabilidade.", limit: 1500, from: [["F15", "receita e preço"], ["F14", "canais"]] }
    ]
  },
  {
    k: "gestao", n: 4, t: "Gestão",
    items: [
      { id: "gestaoDesc", type: "text", t: "Gestão do negócio", q: "Como você pretende acompanhar o desempenho do seu negócio?", hint: "Cite as principais métricas, processos e áreas que serão estruturadas e as ferramentas.", limit: 1000, from: [["F18", "métricas e ferramentas"]] },
      { id: "gestaoAtual", type: "select", t: "Maturidade atual do negócio", q: "Qual o grau de maturidade atual do negócio?", opts: MAT, from: [["F8", "estágio e provas"]] },
      { id: "gestaoPret", type: "select", t: "Maturidade pretendida em 12 meses", q: "Qual o grau de maturidade que se pretende atingir ao final de 12 meses?", opts: MAT, from: [["F9", "meta de 12 meses"]] }
    ]
  },
  {
    k: "cronograma", n: 5, t: "Cronograma",
    items: [
      { id: "cronoNota", type: "note", t: "Cronograma físico de atividades", text: "Até 10 etapas, com até 5 atividades cada, para 12 meses. Cada atividade tem nome (150 caracteres), descrição (500 na etapa 1 e 1000 nas adicionadas), indicadores (200 na etapa 1 e 1000 nas adicionadas), início e fim no formato DD/MM/AAAA. Use as suas respostas F9 a F12 para definir as etapas.", from: [["F9", "meta de 12 meses"], ["F10", "recursos"], ["F11", "profissionais"], ["F12", "pesquisas e testes"]], action: "crono" }
    ]
  },
  {
    k: "orcamento", n: 6, t: "Orçamento",
    items: [
      { id: "orcNota", type: "note", t: "Plano de aplicação dos recursos", text: "Itens de custeio e de capital, cada um com rubrica, origem (subvenção ou contrapartida), descrição e justificativa, quantidade e valor unitário. Subvenção até R$ 80.000, contrapartida mínima de 5%, só itens financiáveis. Cada recurso que você listou em F10 e F11 deve virar uma linha com cotação.", from: [["F10", "recursos"], ["F11", "profissionais"]], action: "orcamento" }
    ]
  },
  {
    k: "equipe", n: 7, t: "Equipe",
    items: [
      { id: "equipeTec", type: "text", t: "Domínio da tecnologia", q: "Existem conhecimentos-chave, tecnologias de suporte ou know-how essenciais para o sucesso da solução?", hint: "Descreva os fatores essenciais de domínio tecnológico e as parcerias já firmadas.", limit: 500, from: [["F20", "conhecimento e parcerias"], ["F11", "profissionais"]] },
      { id: "equipeDesc", type: "text", t: "Constituição da equipe executora", q: "A equipe executora domina plenamente as tecnologias necessárias?", hint: "Descreva como a equipe está constituída, em ordem de relevância, com sócios, colaboradores e parcerias.", limit: 500, from: [["F19", "equipe e funções"]] },
      { id: "equipeBolsista", type: "select", t: "Colaborador bolsista", q: "O projeto precisará de um colaborador bolsista para dar suporte ao desenvolvimento?", opts: [["nao", "Não", ""], ["sim", "Sim", ""]], from: [["F11", "profissionais"]] },
      { id: "equipeMembros", type: "note", t: "Membros da equipe", text: "Até 5 membros, contando com o proponente, todos cadastrados no sistema. Para cada um: CPF ou passaporte, e-mail, formação, posição no projeto e principais atividades (até 1000 caracteres). Cada membro também precisa da declaração individual assinada. Os dados pessoais não ficam nesta página.", from: [["F19", "equipe e funções"]], action: "declaracao" }
    ]
  },
  {
    k: "historico", n: 8, t: "Histórico",
    items: [
      { id: "histEmpresa", type: "select", t: "Formalização da empresa", q: "A empresa já está formalizada? Se a proposta for aprovada, o CNPJ será constituído ou já existe?", opts: [
        ["sera", "Caso a proposta seja aprovada, o CNPJ ainda será constituído", ""],
        ["existe", "O CNPJ já está constituído de acordo com os regramentos do edital", ""]
      ], from: [] }
    ]
  },
  {
    k: "resumo", n: 9, t: "Resumo",
    items: [
      { id: "resumoDesc", type: "text", t: "Resumo do negócio (press release)", q: "Descreva a solução e o negócio de maneira clara e objetiva.", hint: "Imagine que este seja o único campo para apresentar a proposta: principais pontos, como viabilizar o negócio e como desenvolver a solução.", limit: 500, from: [["F3", "objetivo"], ["F1", "público"], ["F4", "funcionamento"]] }
    ]
  },
  {
    k: "midias", n: 10, t: "Mídias",
    items: [
      { id: "videoUrl", type: "url", t: "Vídeo de pitch (obrigatório)", q: "Insira o link de um vídeo de até 3 minutos apresentando a proposta.", hint: "YouTube ou Vimeo, nunca em modo privado. No YouTube use Não Listado ou Público.", from: [["F3", "objetivo"], ["F4", "funcionamento"], ["F7", "benefício"]] },
      { id: "midiaOpc", type: "note", t: "Pitch deck e logo (opcionais)", text: "Pitch deck em PDF de até 5 MB, publicado junto à ideia. Logo ou imagem com no mínimo 200x200 pixels e até 5 MB.", from: [] }
    ]
  }
];

export const TL_IDS = TL.reduce((a, d) => a.concat(d.tasks.map((t) => t[0])), []);
