import React, { useState, useEffect, useMemo, useContext, createContext, useRef } from "react";
import Respostas, { Timeline } from "./respostas.jsx";
import { CRONO_INICIAL, ORC_INICIAL } from "./planos.jsx";
import { TL_IDS } from "./respostas-data.js";

/* O localStorage é por domínio, não por pasta: as cópias do guia no mesmo domínio (github.io)
   precisam de chaves separadas, senão uma sobrescreve as respostas da outra. */
const LEGACY_KEY = "centelha-al-fase2-v2";
const SLUG = (() => {
  try {
    return (location.pathname.split("/").filter(Boolean)[0] || "local").replace(/\.html?$/i, "").toLowerCase();
  } catch (e) {
    return "local";
  }
})();
const STORE_KEY = LEGACY_KEY + ":" + SLUG;
function loadStore() {
  try {
    let raw = localStorage.getItem(STORE_KEY);
    /* o repositório original (agora Ballon) herda o que já estava salvo na chave antiga */
    if (raw === null && SLUG === "ballon") raw = localStorage.getItem(LEGACY_KEY);
    return JSON.parse(raw) || {};
  } catch (e) {
    return {};
  }
}
function saveStore(s) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
    return true;
  } catch (e) {
    return false;
  }
}
const brl = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const BRT = (iso, end) => /* @__PURE__ */ new Date(iso + (end ? "T23:59:59-03:00" : "T00:00:00-03:00"));
const fmt = (iso) => {
  const [y, m, d] = iso.split("-");
  return d + "/" + m + "/" + y;
};
const DEADLINE = (/* @__PURE__ */ new Date("2026-12-04T18:00:00-03:00")).getTime();
function useNow() {
  const [n, setN] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setN(Date.now()), 6e4);
    return () => clearInterval(t);
  }, []);
  return n;
}
const ELEG = [
  ["e1", "O resultado final da Fase 1 (12/11/2026) traz a sua ideia classificada e voc\xEA abre a nota e o parecer no Sistema Centelha.", "12.1.2, 13.1"],
  ["e2", "Coordenador com 18 anos completos, residente em Alagoas, com comprovante de resid\xEAncia atualizado, e adimplente com FAPEAL, SECTI-AL e SEBRAE-AL.", "3.1.1 a-f"],
  ["e3", "Coordenador nunca foi s\xF3cio de empresa contratada na 1\xAA ou 2\xAA edi\xE7\xE3o do Centelha, nem em qualquer edi\xE7\xE3o do Tecnova.", "3.1.1 g"],
  ["e4", "Coordenador n\xE3o \xE9 s\xF3cio de outra empresa com atividade afim \xE0 ideia. Se for, isso precisa ser resolvido antes, porque exige declara\xE7\xE3o assinada e pode barrar a proposta.", "3.1.1 h"],
  ["e5", "Coordenador tem pelo menos 20 horas semanais para o projeto e domina ao menos uma compet\xEAncia essencial: t\xE9cnica, de gest\xE3o ou de mercado.", "3.1.1 i-j"],
  ["e6", "Empresa, se j\xE1 existir: sediada em Alagoas, ME ou EPP (MEI e EI n\xE3o valem), faturamento at\xE9 R$ 4,8 milh\xF5es e constitu\xEDda depois de 28/05/2025. Se a proposta for por uma empresa que j\xE1 existe, confira a data de abertura no cart\xE3o CNPJ. Se a empresa n\xE3o atende ou n\xE3o existe, siga como pessoa f\xEDsica e abra a empresa ap\xF3s a aprova\xE7\xE3o (at\xE9 26/03/2027). O Inova Simples \xE9 aceito, com o certificado CINOVA.", "3.1.2, 4.8"],
  ["e7", "Equipe com no m\xE1ximo 5 pessoas (incluindo voc\xEA), todas cadastradas no Sistema Centelha e nenhuma em outro projeto da Fase 2.", "3.3, 3.4"],
  ["e8", "Ningu\xE9m da equipe tem v\xEDnculo profissional ou parentesco at\xE9 3\xBA grau com MCTI, Finep, CNPq, Funda\xE7\xE3o CERTI, FAPEAL, SECTI-AL ou SEBRAE-AL.", "3.6"],
  ["e9", "Se algu\xE9m da equipe for servidor p\xFAblico: regimento interno da institui\xE7\xE3o verificado e carta de anu\xEAncia providenciada.", "3.1.1.1"]
];
const RISCOS = [
  ["Pedir mais de R$ 80.000 de subven\xE7\xE3o elimina a proposta.", "5.4"],
  ["Nota menor que 2 em Consist\xEAncia da Proposta (modelo de neg\xF3cio, cronograma e or\xE7amento) elimina, mesmo com nota alta no resto.", "10.2 c"],
  ["Rascunho n\xE3o conta. S\xF3 vale proposta enviada pelo Sistema Centelha at\xE9 18h de 04/12/2026, por nenhum outro meio.", "4.5, 4.6"],
  ["Pessoa em dois projetos na Fase 2: todas as propostas dela s\xE3o desclassificadas. D\xE1 para retirar a pessoa da equipe at\xE9 o fim do prazo.", "3.3, 3.3.1"],
  ["Campos obrigat\xF3rios incompletos, anexos incorretos ou ileg\xEDveis.", "9.3 d"],
  ["Conte\xFAdo similar a outra proposta, ou equipes executoras similares em propostas diferentes.", "9.3 a-b"],
  ["Trocar o coordenador durante a sele\xE7\xE3o desclassifica. O nome do projeto da Fase 1 tamb\xE9m n\xE3o pode mudar.", "3.2, 4.2.1.1"],
  ["Na Fase 2 o v\xEDdeo pitch de at\xE9 3 minutos \xE9 obrigat\xF3rio.", "4.2.2 l"]
];
const FACTS = [
  ["Prazo de envio", "04/12/2026, 18h", "Hor\xE1rio de Bras\xEDlia, pelo Sistema Centelha"],
  ["Subven\xE7\xE3o", "at\xE9 R$ 80.000", "Em at\xE9 2 parcelas, n\xE3o reembols\xE1vel"],
  ["Bolsas CNPq", "at\xE9 R$ 50.000", "Por projeto, modalidades DTI, EV e SET"],
  ["Contrapartida", "m\xEDn. 5%", "Da subven\xE7\xE3o contratada, em dinheiro"],
  ["Execu\xE7\xE3o", "12 meses", "Contados da assinatura do Termo de Outorga"],
  ["Nota final", "(F1 + F2) / 2", "At\xE9 47 projetos aprovados"]
];
const PLANO = [
  { id: "p1", titulo: "Destravar", faixa: "17/11 a 19/11", start: "2026-11-17", end: "2026-11-19", tasks: [
    ["p1a", "Abrir o formul\xE1rio da Fase 2 no Sistema Centelha e copiar todos os campos, limites de caracteres e anexos para o documento mestre.", "4.3, 4.5"],
    ["p1b", "Ler a nota e o parecer da Fase 1 e listar cada ponto fraco apontado. Cada um vira uma resposta na Fase 2.", "12.1.2, 13.1"],
    ["p1c", "Fechar a elegibilidade com a lista da aba Início.", "3.1"],
    ["p1d", "Fechar a equipe, cadastrar cada pessoa no Sistema e confirmar que ningu\xE9m est\xE1 em outro projeto.", "3.3, 3.4"],
    ["p1e", "Decidir o valor de subven\xE7\xE3o a pedir (at\xE9 R$ 80.000) e se haver\xE1 bolsa CNPq.", "5.2, 6"]
  ] },
  { id: "p2", titulo: "Levantar dados", faixa: "20/11 a 24/11", nota: "20/11 \xE9 feriado nacional (Consci\xEAncia Negra).", start: "2026-11-20", end: "2026-11-24", tasks: [
    ["p2a", "Reunir as evid\xEAncias do est\xE1gio atual: prot\xF3tipo, testes, entrevistas, pilotos, cartas de inten\xE7\xE3o, receita.", "4.2.2 b"],
    ["p2b", "Levantar mercado com fontes e ano: segmento, TAM, SAM, SOM, concorrentes, pre\xE7os.", "4.2.2 d"],
    ["p2c", "Pedir cota\xE7\xF5es e propostas para cada item do or\xE7amento, com valor e data.", "4.2.2 h"],
    ["p2d", "Definir o que existir\xE1 ao fim dos 12 meses e quais marcos provam isso.", "4.2.2 c"],
    ["p2e", "Colher curr\xEDculo, fun\xE7\xE3o e carga hor\xE1ria de cada membro da equipe.", "3.1.3 c"]
  ] },
  { id: "p3", titulo: "Redigir", faixa: "25/11 a 29/11", nota: "Mande d\xFAvidas \xE0 FAPEAL at\xE9 26/11. A resposta leva at\xE9 72 horas \xFAteis.", start: "2026-11-25", end: "2026-11-29", tasks: [
    ["p3a", "Escrever primeiro cronograma e or\xE7amento. Juntos pesam cerca de 27% da nota da Fase 2.", "10.2"],
    ["p3b", "Escrever solu\xE7\xE3o, est\xE1gio atual e pretendido, mercado, modelo de neg\xF3cio e impacto.", "4.2.2 a-e"],
    ["p3c", "Escrever gest\xE3o, equipe, dom\xEDnio da tecnologia e parcerias.", "4.2.2 f, i, j"],
    ["p3d", "Enviar as d\xFAvidas pendentes para centelha.alagoas@gmail.com ou pelo helpdesk.", "4.9"],
    ["p3e", "Colher a assinatura das declara\xE7\xF5es individuais de todos os membros.", "3.3.2, 3.4"]
  ] },
  { id: "p4", titulo: "V\xEDdeo e revis\xE3o", faixa: "30/11 a 02/12", start: "2026-11-30", end: "2026-12-02", tasks: [
    ["p4a", "Roteirizar, gravar e publicar o v\xEDdeo de at\xE9 3 minutos como N\xE3o Listado ou P\xFAblico no YouTube, ou compartilhado no Vimeo.", "4.2.2 l"],
    ["p4b", "Abrir o link do v\xEDdeo em janela an\xF4nima para confirmar que qualquer pessoa assiste.", "4.2.2 l"],
    ["p4c", "Pedir a algu\xE9m que n\xE3o escreveu a proposta para avali\xE1-la com a tabela de pesos da aba Informa\xE7\xF5es.", "10.2"],
    ["p4d", "Escrever o resumo public\xE1vel por \xFAltimo, sem segredos industriais nem dados sens\xEDveis.", "4.2.2 k"],
    ["p4e", "Congelar os textos no fim do dia 02/12.", ""]
  ] },
  { id: "p5", titulo: "Enviar", faixa: "03/12 e 04/12", nota: "A FAPEAL n\xE3o responde por congestionamento do sistema. Envie no dia 03.", start: "2026-12-03", end: "2026-12-04", tasks: [
    ["p5a", "Preencher o sistema com o texto congelado, anexar o PDF opcional e clicar em enviar. Salvar rascunho n\xE3o basta.", "4.5.4"],
    ["p5b", "Confirmar o e-mail autom\xE1tico de recebimento e guardar print e PDF da vers\xE3o enviada.", "4.5.1"],
    ["p5c", "\xDAltimo dia para qualquer edi\xE7\xE3o: 04/12 at\xE9 18h. Vale sempre a \xFAltima vers\xE3o salva.", "4.5.3, 4.6"]
  ] }
];
const DOCS_A = [
  ["da1", "Formul\xE1rio da Fase 2 completo no Sistema Centelha (campos a a k)", "Todos os campos obrigat\xF3rios preenchidos. Incompleto desclassifica.", "4.2.2, 9.3 d"],
  ["da2", "V\xEDdeo pitch de at\xE9 3 minutos (obrigat\xF3rio)", "Link do YouTube N\xE3o Listado ou P\xFAblico, ou do Vimeo compartilhado.", "4.2.2 l"],
  ["da3", "PDF de apoio \xE0 apresenta\xE7\xE3o (opcional)", "S\xF3 entra se acrescentar algo que o formul\xE1rio n\xE3o comporta.", "4.2.2 m"],
  ["da4", "Cadastro de cada membro da equipe no Sistema Centelha", "Quem n\xE3o estiver cadastrado n\xE3o \xE9 considerado na avalia\xE7\xE3o.", "3.1.3 e, 3.4"],
  ["da5", "Declara\xE7\xE3o de participa\xE7\xE3o individual assinada, de cada membro", "O edital menciona esta declara\xE7\xE3o na Fase 2 e tamb\xE9m ap\xF3s a aprova\xE7\xE3o. Veja no formul\xE1rio se h\xE1 campo de envio. Na d\xFAvida, colha j\xE1.", "3.3.2, 3.4"],
  ["da6", "Declara\xE7\xE3o individual de 20 horas semanais de dedica\xE7\xE3o", "Exigida do proponente. Prepare agora, mesmo que s\xF3 seja enviada na contrata\xE7\xE3o.", "3.1.1 j, 14.1 o"]
];
const DOCS_B = [
  ["db_a", "a", "CNPJ com porte (ME ou EPP), nome e endere\xE7o atualizado", "Cart\xE3o CNPJ, Receita Federal", "14.1-a_CNPJ.pdf"],
  ["db_b", "b", "Contrato Social registrado e atualiza\xE7\xF5es, ou certificado CINOVA (Inova Simples)", "JUCEAL, RCPJ ou portal Inova Simples", "14.1-b_Contrato-Social.pdf"],
  ["db_c", "c", "Certid\xE3o Conjunta Negativa de Tributos Federais e D\xEDvida Ativa da Uni\xE3o", "Receita Federal e PGFN", "14.1-c_CND-Federal.pdf"],
  ["db_d", "d", "Certid\xE3o Negativa da Fazenda Estadual", "SEFAZ-AL", "14.1-d_CND-Estadual.pdf"],
  ["db_e", "e", "Certid\xE3o Negativa da Fazenda Municipal", "Prefeitura do munic\xEDpio sede", "14.1-e_CND-Municipal.pdf"],
  ["db_f", "f", "Certid\xE3o Negativa de D\xE9bitos Trabalhistas", "Tribunal Superior do Trabalho", "14.1-f_CNDT.pdf"],
  ["db_g", "g", "Certificado de Regularidade do FGTS", "Caixa Econ\xF4mica Federal", "14.1-g_CRF-FGTS.pdf"],
  ["db_h", "h", "CPF e RG do respons\xE1vel da empresa ou proponente", "Documentos pessoais", "14.1-h_CPF-RG.pdf"],
  ["db_i", "i", "Comprovante de resid\xEAncia do respons\xE1vel", "Conta recente em nome do respons\xE1vel", "14.1-i_Residencia.pdf"],
  ["db_j", "j", "Conta corrente exclusiva do projeto no Banco do Brasil: declara\xE7\xE3o ou extrato com nome personalizado, nome e CNPJ da empresa, n\xFAmero da conta e ag\xEAncia", "Banco do Brasil", "14.1-j_Conta-BB.pdf"],
  ["db_k", "k", "Declara\xE7\xE3o do respons\xE1vel legal de que a empresa n\xE3o tem s\xF3cios em outra empresa de atividade afim ao projeto", "Modelo a redigir, assinatura do respons\xE1vel legal", "14.1-k_Decl-Socios.pdf"],
  ["db_l", "l", "Declara\xE7\xE3o do coordenador e de cada integrante: sem v\xEDnculo ou parentesco at\xE9 3\xBA grau com as institui\xE7\xF5es do programa, sem projeto aprovado em outro estado, compromisso com as atividades do Centelha", "Uma declara\xE7\xE3o por pessoa", "14.1-l_Decl-Equipe.pdf"],
  ["db_m", "m", "Carta de anu\xEAncia de todos os integrantes da equipe executora", "Uma carta por pessoa", "14.1-m_Anuencia-Equipe.pdf"],
  ["db_n", "n", "Carta de anu\xEAncia da institui\xE7\xE3o de v\xEDnculo, somente se houver servidor p\xFAblico na equipe", "Institui\xE7\xE3o do servidor", "14.1-n_Anuencia-Servidor.pdf"],
  ["db_o", "o", "Declara\xE7\xE3o individual de 20 horas semanais de dedica\xE7\xE3o", "Assinada por quem se compromete", "14.1-o_Decl-20h.pdf"]
];
const CRONO = [
  ["2026-05-28", "2026-05-28", "28/05/2026", "Lan\xE7amento da chamada p\xFAblica", ""],
  ["2026-05-28", "2026-08-17", "28/05 a 17/08/2026", "Fase 1: submiss\xE3o das ideias inovadoras", ""],
  ["2026-08-18", "2026-09-17", "18/08 a 17/09/2026", "Fase 1: avalia\xE7\xE3o e sele\xE7\xE3o", ""],
  ["2026-09-29", "2026-09-29", "29/09/2026", "Fase 1: resultado preliminar", ""],
  ["2026-09-30", "2026-10-09", "30/09 a 09/10/2026", "Fase 1: recursos administrativos", ""],
  ["2026-11-12", "2026-11-12", "12/11/2026", "Fase 1: resultado final das ideias selecionadas", ""],
  ["2026-11-13", "2026-12-04", "13/11 a 04/12/2026", "Fase 2: submiss\xE3o dos Projetos de Fomento", "At\xE9 18h de 04/12 pelo Sistema Centelha. \xC9 o prazo que importa agora."],
  ["2026-12-10", "2027-01-20", "10/12/2026 a 20/01/2027", "Fase 2: avalia\xE7\xE3o e sele\xE7\xE3o", "Dois avaliadores. Um terceiro arbitra s\xF3 se uma nota classifica e a outra desclassifica e a diferen\xE7a entre elas \xE9 de 20% ou mais. A nota do \xE1rbitro substitui as anteriores."],
  ["2027-01-29", "2027-01-29", "29/01/2027", "Fase 2: resultado preliminar", "Nota e parecer ficam dispon\xEDveis no sistema."],
  ["2027-01-30", "2027-02-08", "30/01 a 08/02/2027", "Fase 2: recursos administrativos", "Um \xFAnico recurso por fase, pelo helpdesk, no modelo da plataforma, com assinatura digital gov.br. N\xE3o aceita documentos novos."],
  ["2027-02-26", "2027-02-26", "26/02/2027", "Resultado final da Fase 2 e publica\xE7\xE3o no Di\xE1rio Oficial", ""],
  ["2027-02-27", "2027-03-26", "at\xE9 26/03/2027", "Constituir a empresa (se necess\xE1rio) e enviar a documenta\xE7\xE3o do item 14.1", "Um \xFAnico e-mail com os PDFs separados. Atraso faz perder a vaga para um suplente."],
  ["2027-03-27", "2027-05-26", "at\xE9 26/05/2027", "Contrata\xE7\xE3o dos projetos de fomento", "Plano de trabalho f\xEDsico e financeiro aprovado pela FAPEAL e documenta\xE7\xE3o completa."],
  ["2027-05-27", "2027-06-26", "at\xE9 26/06/2027", "Chamada de suplentes", "Suplentes: 30 dias para a documenta\xE7\xE3o e 60 dias para contratar."],
  ["2027-06-27", "2028-12-31", "12 meses ap\xF3s a contrata\xE7\xE3o", "Execu\xE7\xE3o dos projetos", "Presta\xE7\xE3o de contas final em at\xE9 60 dias corridos do fim da vig\xEAncia do Termo."]
];
const DEPOIS = [
  "Termo de Outorga assinado e extrato publicado, contrapartida depositada em conta exclusiva e extrato enviado \xE0 FAPEAL. S\xF3 ent\xE3o sai a 1\xAA parcela. (15.1)",
  "Despesas s\xF3 valem depois do Termo e do recebimento da subven\xE7\xE3o. Nada anterior \xE9 reembolsado, nem custos de abrir a empresa. (7.3)",
  "2\xAA parcela: pelo menos 80% da 1\xAA usada, presta\xE7\xE3o de contas parcial aprovada e 2\xAA contrapartida depositada. (15.3)",
  "Mudan\xE7a de rubrica, de plano de trabalho ou prorroga\xE7\xE3o s\xF3 com autoriza\xE7\xE3o expressa da FAPEAL. (16.2)",
  "Participar das capacita\xE7\xF5es, visitas t\xE9cnicas e pesquisas de monitoramento por at\xE9 5 anos ap\xF3s o programa. (3.9, 16.6)",
  "Descumprimento obriga a devolver os recursos corrigidos em 30 dias. (17.4)"
];
const PESOS = [
  ["Or\xE7amento", "O", 13.3, true],
  ["Cronograma f\xEDsico", "CF", 13.3, true],
  ["Potencial de desenvolvimento tecnol\xF3gico", "PDT", 11.1, false],
  ["Fornecimento de valor para o mercado", "FV", 8.3, false],
  ["Potencial de escala", "PE", 8.3, false],
  ["Potencial de impacto socioambiental positivo", "PI", 8.3, false],
  ["Externalidades socioambientais", "EX", 8.3, false],
  ["Dom\xEDnio tecnol\xF3gico", "DT", 8.3, false],
  ["Capacidade de execu\xE7\xE3o", "CE", 8.3, false],
  ["Modelo de neg\xF3cio", "MN", 6.7, false],
  ["Evid\xEAncias do est\xE1gio de desenvolvimento", "EED", 5.6, false]
];
const INFO = [
  {
    k: "a",
    t: "Descri\xE7\xE3o detalhada da solu\xE7\xE3o",
    crit: "PDT (11,1%)",
    ref: "4.2.2 a",
    pede: "Caracter\xEDsticas inovadoras, funcionalidades, diferenciais e benef\xEDcios gerados.",
    levantar: ["Lista de funcionalidades com prioridade: essencial, importante, futura", "Para cada uma, o problema que resolve e quem sente essa dor", "Diferencial concreto frente a 3 a 5 alternativas que o cliente usa hoje", "Benef\xEDcio que se pode medir: tempo, custo, receita ou acesso", "O que \xE9 novidade ou aperfei\xE7oamento, no conceito de inova\xE7\xE3o da Lei 13.243/2016"],
    organizar: "Uma tabela: funcionalidade, problema, diferencial, benef\xEDcio, est\xE1gio atual. Ela alimenta tamb\xE9m os campos b, c e g."
  },
  {
    k: "b",
    t: "Est\xE1gio atual e evid\xEAncias",
    crit: "EED (5,6%)",
    ref: "4.2.2 b",
    pede: "Em que ponto a solu\xE7\xE3o est\xE1 hoje e as evid\xEAncias disso.",
    levantar: ["Prot\xF3tipo ou MVP: prints, v\xEDdeo curto, link ou reposit\xF3rio", "Valida\xE7\xE3o com clientes: quantas entrevistas, quando, o que aprenderam", "Pilotos, testes e m\xE9tricas de uso", "Cartas de inten\xE7\xE3o ou pr\xE9-vendas, com nome, data e assinatura", "Receita ou contratos j\xE1 fechados, se houver"],
    organizar: "Pasta de evid\xEAncias numeradas (E01, E02...) e uma tabela: afirma\xE7\xE3o do texto, evid\xEAncia que a prova, data. Toda frase de est\xE1gio atual aponta para uma evid\xEAncia."
  },
  {
    k: "c",
    t: "Est\xE1gio pretendido e estrat\xE9gia de desenvolvimento",
    crit: "PDT (11,1%)",
    ref: "4.2.2 c",
    pede: "Onde a solu\xE7\xE3o estar\xE1 ao fim do projeto e como chegar l\xE1.",
    levantar: ["Entrega final dos 12 meses: MVP, vers\xE3o comercial, primeiros clientes pagantes", "Roadmap t\xE9cnico por trimestre", "Riscos tecnol\xF3gicos e como cada um ser\xE1 reduzido", "Indicadores de sucesso com meta num\xE9rica"],
    organizar: "Roadmap em 4 trimestres, cada marco com um entreg\xE1vel verific\xE1vel. Os marcos viram as atividades do cronograma (campo g)."
  },
  {
    k: "d",
    t: "Mercado, clientes, modelo de neg\xF3cio e monetiza\xE7\xE3o",
    crit: "FV + PE (16,7%) e MN (6,7%)",
    ref: "4.2.2 d",
    pede: "Mercado, segmento de clientes, modelo de neg\xF3cio e estrat\xE9gia de monetiza\xE7\xE3o.",
    levantar: ["Perfil do cliente ideal e tamanho do segmento: TAM, SAM, SOM, com fonte e ano", "Concorrentes diretos e indiretos, com pre\xE7o e diferen\xE7a", "Pre\xE7o, formas de cobran\xE7a, custo de aquisi\xE7\xE3o, margem", "Canais de venda e primeiros clientes identificados", "Proje\xE7\xE3o de receita para 12 a 36 meses e premissas", "Caminho de escala: outras cidades, estados ou segmentos"],
    organizar: "Planilha com abas Mercado, Concorrentes, Pre\xE7o e Proje\xE7\xE3o. Toda premissa fica numa c\xE9lula com fonte, para o texto citar o n\xFAmero e a fonte."
  },
  {
    k: "e",
    t: "Impacto socioambiental positivo e negativo",
    crit: "PI + EX (16,7%)",
    ref: "4.2.2 e",
    pede: "Contexto de impacto positivo e negativo gerado pela solu\xE7\xE3o e pela opera\xE7\xE3o do neg\xF3cio.",
    levantar: ["ODS relacionados e um indicador para cada um", "Quem se beneficia e quantas pessoas, com estimativa", "Efeitos negativos poss\xEDveis: uso de dados pessoais (LGPD), exclus\xE3o digital, energia, res\xEDduos, concentra\xE7\xE3o de renda", "Medida de mitiga\xE7\xE3o para cada efeito negativo"],
    organizar: "Duas colunas lado a lado, positivo e negativo, cada linha com indicador e mitiga\xE7\xE3o. O edital avalia os dois separadamente (PI e EX), ent\xE3o responda os dois."
  },
  {
    k: "f",
    t: "Gest\xE3o e maturidade do neg\xF3cio",
    crit: "Sem peso pr\xF3prio. Apoia MN e CE",
    ref: "4.2.2 f",
    pede: "Aspectos de gest\xE3o e grau de maturidade atual e pretendido.",
    levantar: ["Como a empresa decide, acompanha metas e controla finan\xE7as hoje", "Ferramentas, rotinas e respons\xE1veis", "N\xEDvel de maturidade atual e o pretendido ao fim do projeto"],
    organizar: "Uma p\xE1gina com pap\xE9is, rotinas e indicadores acompanhados, mais uma frase sobre o antes e o depois."
  },
  {
    k: "g",
    t: "Cronograma f\xEDsico",
    crit: "CF (13,3%)",
    ref: "4.2.2 g",
    pede: "Cronograma detalhado do desenvolvimento da solu\xE7\xE3o e do neg\xF3cio.",
    levantar: ["Atividades dos 12 meses, contados da assinatura do Termo e n\xE3o da submiss\xE3o", "Para cada uma: in\xEDcio, fim, respons\xE1vel, entreg\xE1vel", "Depend\xEAncias entre atividades", "Rubrica do or\xE7amento que financia cada atividade"],
    organizar: "Planilha de Gantt em meses M1 a M12, com a coluna de rubrica preenchida. \xC9 a base do or\xE7amento: nenhuma despesa sem atividade."
  },
  {
    k: "h",
    t: "Or\xE7amento e sustentabilidade financeira",
    crit: "O (13,3%)",
    ref: "4.2.2 h",
    pede: "Plano de aplica\xE7\xE3o dos recursos de subven\xE7\xE3o e planejamento de sustentabilidade financeira.",
    levantar: ["Cota\xE7\xF5es com valor, data e fornecedor para cada item", "Rubrica de cada gasto (7.1 a-h) e checagem contra a lista de itens n\xE3o financi\xE1veis", "Quanto vir\xE1 de subven\xE7\xE3o e quanto de contrapartida", "Como o neg\xF3cio se sustenta depois que a subven\xE7\xE3o acabar"],
    organizar: "Use a aba Or\xE7amento desta p\xE1gina. Cada linha com rubrica, atividade que a justifica e cota\xE7\xE3o arquivada."
  },
  {
    k: "i",
    t: "Equipe executora",
    crit: "DT + CE (16,7%)",
    ref: "4.2.2 i, 3.1.3",
    pede: "Dados e informa\xE7\xF5es sobre a equipe de execu\xE7\xE3o.",
    levantar: ["At\xE9 5 pessoas, incluindo o coordenador", "Para cada uma: fun\xE7\xE3o efetiva, horas por semana, experi\xEAncia que prova a capacidade", "Curr\xEDculo Lattes ou LinkedIn atualizado", "Cadastro no Sistema Centelha e declara\xE7\xE3o assinada"],
    organizar: "Quadro: pessoa, fun\xE7\xE3o, horas semanais, compet\xEAncia, atividades do cronograma em que atua, status do cadastro e da declara\xE7\xE3o."
  },
  {
    k: "j",
    t: "Dom\xEDnio da tecnologia e parcerias",
    crit: "DT (8,3%)",
    ref: "4.2.2 j",
    pede: "Dom\xEDnio da tecnologia e previs\xE3o de parcerias de desenvolvimento, se houver.",
    levantar: ["O que a equipe j\xE1 domina e o que vai aprender ou contratar", "Propriedade intelectual: o que se pretende proteger e onde registrar", "Parceiros poss\xEDveis, como universidades, institutos e incubadoras, com carta de interesse"],
    organizar: "Tabela: tecnologia, quem domina, n\xEDvel, lacuna, como ser\xE1 coberta. Cartas de parceria na pasta de evid\xEAncias."
  },
  {
    k: "k",
    t: "Resumo public\xE1vel",
    crit: "Sem crit\xE9rio pr\xF3prio",
    ref: "4.2.2 k",
    pede: "Resumo com as principais informa\xE7\xF5es e o objetivo da proposta.",
    levantar: ["Problema, solu\xE7\xE3o, p\xFAblico, resultado esperado e valor solicitado em poucas linhas"],
    organizar: "Escreva por \xFAltimo. O nome diz que pode ser divulgado, ent\xE3o deixe de fora segredos industriais e dados sens\xEDveis."
  },
  {
    k: "l",
    t: "V\xEDdeo pitch, at\xE9 3 minutos (obrigat\xF3rio)",
    crit: "Apresenta toda a proposta",
    ref: "4.2.2 l",
    pede: "Link do YouTube em formato N\xE3o Listado ou P\xFAblico, ou do Vimeo em formato compartilhado.",
    levantar: ["Roteiro com tempos: problema, solu\xE7\xE3o e demonstra\xE7\xE3o, mercado e tra\xE7\xE3o, equipe, uso da verba", "Telas ou prot\xF3tipo para mostrar em vez de descrever", "\xC1udio limpo e v\xEDdeo abrindo em janela an\xF4nima"],
    organizar: "Roteiro na pasta do v\xEDdeo. Divis\xE3o sugerida: problema 30 s, solu\xE7\xE3o e demonstra\xE7\xE3o 60 s, mercado e tra\xE7\xE3o 30 s, equipe 30 s, pedido e uso da verba 30 s."
  }
];
const NAO_FIN = [
  "Itens que n\xE3o t\xEAm rela\xE7\xE3o com o projeto",
  "Obras e constru\xE7\xE3o civil",
  "Eventos, recep\xE7\xF5es, festividades, refei\xE7\xF5es e coffee break",
  "Apoio administrativo em geral (contabilidade \xE9 exce\xE7\xE3o)",
  "Pagamento a servidor p\xFAblico ou empregado de estatal",
  "Sal\xE1rios, estagi\xE1rios e outras remunera\xE7\xF5es (pr\xF3-labore \xE9 exce\xE7\xE3o)",
  "Multas e encargos sociais (exceto os do pr\xF3-labore)"
];
const TREE = [
  "Centelha-AL_Fase2/",
  "\u251C\u2500 00_Edital_e_Regras/",
  "\u2502  \u251C\u2500 Edital_06-2026_2a-retificacao.pdf",
  "\u2502  \u2514\u2500 Parecer_Fase1_e_pontos_a_corrigir.md",
  "\u251C\u2500 01_Documento_Mestre/",
  "\u2502  \u2514\u2500 Fase2_textos_a-k_v01.docx        (um arquivo, na ordem do formul\xE1rio)",
  "\u251C\u2500 02_Equipe/",
  "\u2502  \u251C\u2500 Quadro_da_equipe.xlsx",
  "\u2502  \u251C\u2500 Declaracoes_individuais_assinadas/",
  "\u2502  \u2514\u2500 Curriculos/",
  "\u251C\u2500 03_Evidencias_Estagio_Atual/",
  "\u2502  \u251C\u2500 E01_prototipo/",
  "\u2502  \u251C\u2500 E02_validacao_entrevistas/",
  "\u2502  \u251C\u2500 E03_cartas_de_intencao/",
  "\u2502  \u2514\u2500 E04_metricas_e_receita/",
  "\u251C\u2500 04_Mercado_e_Negocio/",
  "\u2502  \u251C\u2500 TAM-SAM-SOM_com_fontes.xlsx",
  "\u2502  \u251C\u2500 Concorrentes.xlsx",
  "\u2502  \u2514\u2500 Preco_e_projecao.xlsx",
  "\u251C\u2500 05_Cronograma_e_Orcamento/",
  "\u2502  \u251C\u2500 Cronograma_M1-M12.xlsx",
  "\u2502  \u251C\u2500 Orcamento_subvencao_contrapartida.xlsx",
  "\u2502  \u2514\u2500 Cotacoes/",
  "\u251C\u2500 06_Impacto_e_Tecnologia/",
  "\u2502  \u251C\u2500 ODS_e_indicadores.md",
  "\u2502  \u251C\u2500 Externalidades_e_mitigacao.md",
  "\u2502  \u2514\u2500 Dominio_tecnologico_PI_parcerias.md",
  "\u251C\u2500 07_Video_Pitch/",
  "\u2502  \u251C\u2500 Roteiro_3min.md",
  "\u2502  \u2514\u2500 link_video.txt",
  "\u251C\u2500 08_Submissao/",
  "\u2502  \u251C\u2500 Versao_enviada_2026-12-0X.pdf",
  "\u2502  \u2514\u2500 Email_de_confirmacao.png",
  "\u2514\u2500 09_Contratacao_Art14/",
  "   \u251C\u2500 14.1-a_CNPJ.pdf",
  "   \u2514\u2500 ... ate 14.1-o_Decl-20h.pdf"
].join("\n");
const PAPEIS = [
  ["Coordenador", "Respons\xE1vel final, fecha as decis\xF5es, envia a proposta e \xE9 o \xFAnico a mexer no sistema."],
  ["Mercado e neg\xF3cio", "Campo d, planilhas de mercado, pre\xE7o e proje\xE7\xE3o."],
  ["T\xE9cnico", "Campos a, b, c, j e as evid\xEAncias de est\xE1gio."],
  ["Or\xE7amento e cronograma", "Campos g e h, cota\xE7\xF5es, rubricas. \xC9 a dupla de maior peso."],
  ["Revisor independente", "Quem n\xE3o escreveu avalia o texto com a tabela de pesos e anota notas de 1 a 5 por crit\xE9rio."],
  ["V\xEDdeo", "Roteiro, grava\xE7\xE3o, publica\xE7\xE3o e teste do link."]
];
const TABS = [
  ["resumo", "In\xEDcio"],
  ["tempo", "Linha do tempo"],
  ["plano", "Plano at\xE9 04/12"],
  ["cronograma", "Datas oficiais"],
  ["documentos", "Documentos"],
  ["informacoes", "Nota e crit\xE9rios"],
  ["orcamento", "Regras do or\xE7amento"],
  ["organizacao", "Organiza\xE7\xE3o"]
];
const PERGUNTAS = "perguntas";
const ROUTES = TABS.map((t) => t[0]).concat([PERGUNTAS]);
const ALL_IDS = [].concat(
  ELEG.map((x) => x[0]),
  PLANO.reduce((a, b) => a.concat(b.tasks.map((t) => t[0])), []),
  DOCS_A.map((x) => x[0]),
  DOCS_B.map((x) => x[0]),
  TL_IDS
);
const Ctx = createContext(null);
function Tag({ kind }) {
  return /* @__PURE__ */ React.createElement("span", { className: "tag tag-" + kind }, kind === "edital" ? "Edital" : "Sugest\xE3o");
}
function Ref({ children }) {
  return children ? /* @__PURE__ */ React.createElement("span", { className: "ref" }, "item ", children) : null;
}
function Check({ id, children, sub, refs, extra }) {
  const { checks, toggle } = useContext(Ctx);
  const on = !!checks[id];
  return /* @__PURE__ */ React.createElement("label", { className: "check" + (on ? " done" : ""), htmlFor: "c-" + id }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", id: "c-" + id, checked: on, onChange: () => toggle(id) }), /* @__PURE__ */ React.createElement("span", { className: "box", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("span", { className: "check-text" }, children, sub ? /* @__PURE__ */ React.createElement("span", { className: "sub" }, sub) : null, refs ? /* @__PURE__ */ React.createElement(Ref, null, refs) : null, extra || null));
}
function Countdown({ compact }) {
  const now = useNow();
  const diff = DEADLINE - now;
  if (diff <= 0) {
    return compact ? /* @__PURE__ */ React.createElement("div", { className: "count-c crit" }, /* @__PURE__ */ React.createElement("strong", null, "Prazo encerrado")) : /* @__PURE__ */ React.createElement("div", { className: "count crit" }, /* @__PURE__ */ React.createElement("div", { className: "count-n" }, "Encerrado"), /* @__PURE__ */ React.createElement("div", { className: "count-s" }, "O prazo de 04/12/2026, 18h, passou."));
  }
  const d = Math.floor(diff / 864e5);
  const hr = Math.floor(diff % 864e5 / 36e5);
  const tone = d <= 3 ? "crit" : d <= 7 ? "warn" : "ok";
  if (compact) {
    return /* @__PURE__ */ React.createElement("div", { className: "count-c " + tone, role: "status" }, /* @__PURE__ */ React.createElement("strong", null, d, " dias ", hr, " h"), /* @__PURE__ */ React.createElement("span", null, "para o envio, 04/12 \xE0s 18h"));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "count " + tone, role: "status" }, /* @__PURE__ */ React.createElement("div", { className: "count-l" }, "Faltam para o envio"), /* @__PURE__ */ React.createElement("div", { className: "count-n" }, d, /* @__PURE__ */ React.createElement("span", null, " dias"), " ", hr, /* @__PURE__ */ React.createElement("span", null, " h")), /* @__PURE__ */ React.createElement("div", { className: "count-s" }, "Prazo final: 04/12/2026, 18h (Bras\xEDlia)"));
}
function Plano() {
  const now = useNow();
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "lede wide" }, "Plano de tr\xE1s para frente a partir de 04/12. Os blocos e as datas internas s\xE3o ", /* @__PURE__ */ React.createElement(Tag, { kind: "sugestao" }), ". As refer\xEAncias entre par\xEAnteses s\xE3o regras do ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" }), "."), /* @__PURE__ */ React.createElement("div", { className: "blocks" }, PLANO.map((b, i) => {
    const st = now > BRT(b.end, true).getTime() ? "past" : now >= BRT(b.start).getTime() ? "now" : "future";
    return /* @__PURE__ */ React.createElement("section", { className: "block " + st, key: b.id }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("span", { className: "block-n" }, i + 1), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, b.titulo), /* @__PURE__ */ React.createElement("div", { className: "block-d" }, b.faixa, st === "now" ? /* @__PURE__ */ React.createElement("span", { className: "pill pill-now" }, "Em curso") : null))), b.nota ? /* @__PURE__ */ React.createElement("p", { className: "note" }, b.nota) : null, /* @__PURE__ */ React.createElement("div", { className: "checks" }, b.tasks.map((t) => /* @__PURE__ */ React.createElement(Check, { key: t[0], id: t[0], refs: t[2] }, t[1]))));
  })));
}
function Cronograma() {
  const now = useNow();
  const firstOpen = CRONO.findIndex((r) => now <= BRT(r[1], true).getTime());
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "lede wide" }, "Cronograma do item 11 da 2\xAA retifica\xE7\xE3o, publicada em 23/10/2026. As datas podem mudar e cabe ao proponente acompanhar as vers\xF5es novas no site do programa (11.2)."), /* @__PURE__ */ React.createElement("ol", { className: "timeline" }, CRONO.map((r, i) => {
    const st = i < firstOpen ? "past" : i === firstOpen ? "now" : "future";
    return /* @__PURE__ */ React.createElement("li", { className: "tl " + st, key: i }, /* @__PURE__ */ React.createElement("div", { className: "tl-when" }, r[2]), /* @__PURE__ */ React.createElement("div", { className: "tl-body" }, /* @__PURE__ */ React.createElement("div", { className: "tl-t" }, r[3], st === "now" ? /* @__PURE__ */ React.createElement("span", { className: "pill pill-now" }, "Agora") : null), r[4] ? /* @__PURE__ */ React.createElement("div", { className: "tl-n" }, r[4]) : null));
  })), /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Depois da aprova\xE7\xE3o ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" })), /* @__PURE__ */ React.createElement("ul", { className: "plain" }, DEPOIS.map((x, i) => /* @__PURE__ */ React.createElement("li", { key: i }, x)))));
}
function Documentos() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Para enviar a Fase 2, at\xE9 04/12/2026 ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" })), /* @__PURE__ */ React.createElement("div", { className: "checks" }, DOCS_A.map((d) => /* @__PURE__ */ React.createElement(Check, { key: d[0], id: d[0], sub: d[2], refs: d[3] }, d[1])))), /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Para contratar, depois do resultado final ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" })), /* @__PURE__ */ React.createElement("div", { className: "callout" }, /* @__PURE__ */ React.createElement("strong", null, "Regras de envio (14.2, 14.3)."), " Um \xFAnico e-mail para centelha.alagoas@gmail.com, com um PDF por documento, cada arquivo nomeado conforme as letras 14.1-a a 14.1-o. Prazo: at\xE9 26/03/2027. Se passar, a vaga vai para um suplente. Certid\xF5es t\xEAm validade, ent\xE3o emita perto da data de envio. Aus\xEAncia de qualquer documento ou inadimpl\xEAncia com \xF3rg\xE3o p\xFAblico impede a contrata\xE7\xE3o (14.4)."), /* @__PURE__ */ React.createElement("div", { className: "checks" }, DOCS_B.map((d) => /* @__PURE__ */ React.createElement(Check, { key: d[0], id: d[0], sub: "Onde obter: " + d[3] + ". Arquivo sugerido: " + d[4], refs: "14.1 " + d[1] }, /* @__PURE__ */ React.createElement("strong", { className: "letter" }, d[1]), " ", d[2])))));
}
function Informacoes() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Onde est\xE1 a nota da Fase 2 ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" })), /* @__PURE__ */ React.createElement("p", { className: "lede" }, "Nota Fase 2 = (S + M + E + 2\xD7CP + I) / 6. Convertida em peso por crit\xE9rio, cronograma e or\xE7amento somam cerca de 27% da nota. A nota final \xE9 a m\xE9dia entre Fase 1 e Fase 2, e a Fase 1 j\xE1 est\xE1 fechada. Valores arredondados."), /* @__PURE__ */ React.createElement("div", { className: "bars" }, PESOS.map((p) => /* @__PURE__ */ React.createElement("div", { className: "bar" + (p[3] ? " hi" : ""), key: p[1] }, /* @__PURE__ */ React.createElement("div", { className: "bar-l" }, /* @__PURE__ */ React.createElement("span", { className: "bar-c" }, p[1]), " ", p[0]), /* @__PURE__ */ React.createElement("div", { className: "bar-t", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("div", { className: "bar-f", style: { width: p[2] / 13.3 * 100 + "%" } })), /* @__PURE__ */ React.createElement("div", { className: "bar-v" }, String(p[2]).replace(".", ","), "%")))), /* @__PURE__ */ React.createElement("div", { className: "callout warn" }, /* @__PURE__ */ React.createElement("strong", null, "Corte eliminat\xF3rio."), " Consist\xEAncia da Proposta (CP) abaixo de 2 elimina. CP = (MN + 2\xD7CF + 2\xD7O) / 5, ou seja, o cronograma e o or\xE7amento mandam nela. A associa\xE7\xE3o entre campos do formul\xE1rio e crit\xE9rios nesta aba \xE9 leitura do texto do edital, que lista as duas coisas em itens separados (4.2.2 e 10.2).")), /* @__PURE__ */ React.createElement("div", { className: "info-grid" }, INFO.map((s) => /* @__PURE__ */ React.createElement("article", { className: "info", key: s.k }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("span", { className: "info-k" }, s.k), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, s.t), /* @__PURE__ */ React.createElement("div", { className: "info-m" }, /* @__PURE__ */ React.createElement("span", null, s.crit), " ", /* @__PURE__ */ React.createElement(Ref, null, s.ref)))), /* @__PURE__ */ React.createElement("p", { className: "info-p" }, s.pede), /* @__PURE__ */ React.createElement("h4", null, "Levantar"), /* @__PURE__ */ React.createElement("ul", null, s.levantar.map((l, i) => /* @__PURE__ */ React.createElement("li", { key: i }, l))), /* @__PURE__ */ React.createElement("h4", null, "Organizar ", /* @__PURE__ */ React.createElement(Tag, { kind: "sugestao" })), /* @__PURE__ */ React.createElement("p", null, s.organizar)))));
}
function OrcamentoInfo() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "facts", "aria-label": "Refer\xEAncia para R$ 80.000" }, /* @__PURE__ */ React.createElement("div", { className: "fact" }, /* @__PURE__ */ React.createElement("div", { className: "fact-l" }, "Subven\xE7\xE3o m\xE1xima"), /* @__PURE__ */ React.createElement("div", { className: "fact-v" }, brl(8e4)), /* @__PURE__ */ React.createElement("div", { className: "fact-s" }, "Acima disso a proposta \xE9 eliminada")), /* @__PURE__ */ React.createElement("div", { className: "fact" }, /* @__PURE__ */ React.createElement("div", { className: "fact-l" }, "Contrapartida m\xEDnima"), /* @__PURE__ */ React.createElement("div", { className: "fact-v" }, brl(4e3)), /* @__PURE__ */ React.createElement("div", { className: "fact-s" }, "5% de R$ 80.000, antes de cada parcela")), /* @__PURE__ */ React.createElement("div", { className: "fact" }, /* @__PURE__ */ React.createElement("div", { className: "fact-l" }, "Teto de pr\xF3-labore"), /* @__PURE__ */ React.createElement("div", { className: "fact-v" }, brl(25200)), /* @__PURE__ */ React.createElement("div", { className: "fact-s" }, "30% de R$ 84.000, se o total do projeto for subven\xE7\xE3o mais contrapartida")), /* @__PURE__ */ React.createElement("div", { className: "fact" }, /* @__PURE__ */ React.createElement("div", { className: "fact-l" }, "Bolsas CNPq"), /* @__PURE__ */ React.createElement("div", { className: "fact-v" }, "at\xE9 R$ 50.000"), /* @__PURE__ */ React.createElement("div", { className: "fact-s" }, "Fora do teto de R$ 80.000"))), /* @__PURE__ */ React.createElement("div", { className: "cols" }, /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Regras que mexem no or\xE7amento ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" })), /* @__PURE__ */ React.createElement("ul", { className: "plain" }, /* @__PURE__ */ React.createElement("li", null, "Contrapartida em dinheiro, gasta no projeto, depositada em conta exclusiva antes de cada parcela. ", /* @__PURE__ */ React.createElement(Ref, null, "5.3")), /* @__PURE__ */ React.createElement("li", null, "S\xF3 valem despesas feitas depois do Termo de Outorga e do recebimento da subven\xE7\xE3o. ", /* @__PURE__ */ React.createElement(Ref, null, "7.3")), /* @__PURE__ */ React.createElement("li", null, "Pr\xF3-labore: s\xF3 s\xF3cios da equipe, parcelas mensais iguais por at\xE9 12 meses. ", /* @__PURE__ */ React.createElement(Ref, null, "7.1 g")), /* @__PURE__ */ React.createElement("li", null, "S\xF3cio que recebe pr\xF3-labore n\xE3o pode receber bolsa CNPq. ", /* @__PURE__ */ React.createElement(Ref, null, "7.2")), /* @__PURE__ */ React.createElement("li", null, "Membro da equipe n\xE3o pode ser pago como prestador de servi\xE7o com recurso do projeto. ", /* @__PURE__ */ React.createElement(Ref, null, "3.1.3.1")), /* @__PURE__ */ React.createElement("li", null, "Item n\xE3o financi\xE1vel no or\xE7amento pode ser cortado antes da contrata\xE7\xE3o, e o valor sai da subven\xE7\xE3o. ", /* @__PURE__ */ React.createElement(Ref, null, "14.6")), /* @__PURE__ */ React.createElement("li", null, "Bolsas DTI, EV e SET seguem a Portaria CNPq 2.262/2025. ", /* @__PURE__ */ React.createElement(Ref, null, "6")), /* @__PURE__ */ React.createElement("li", null, 'O edital n\xE3o define "valor total do projeto" para o limite de 30%. Esta p\xE1gina usa subven\xE7\xE3o mais contrapartida. Confirme com a FAPEAL.'))), /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "N\xE3o financi\xE1vel ", /* @__PURE__ */ React.createElement(Tag, { kind: "edital" })), /* @__PURE__ */ React.createElement("ul", { className: "plain" }, NAO_FIN.map((x, i) => /* @__PURE__ */ React.createElement("li", { key: i }, x))), /* @__PURE__ */ React.createElement("p", { className: "note" }, "Item 8.1."))));
}
function Organizacao() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    try {
      navigator.clipboard.writeText(TREE).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2e3);
      }, () => {
      });
    } catch (e) {
    }
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "lede wide" }, "Tudo nesta aba \xE9 ", /* @__PURE__ */ React.createElement(Tag, { kind: "sugestao" }), ". A ideia \xE9 ter uma fonte \xFAnica para cada informa\xE7\xE3o e conseguir provar cada frase da proposta."), /* @__PURE__ */ React.createElement("div", { className: "cols" }, /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Estrutura de pastas"), /* @__PURE__ */ React.createElement("pre", { className: "tree", tabIndex: "0" }, TREE), /* @__PURE__ */ React.createElement("div", { className: "btns" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "btn", onClick: copy }, copied ? "Copiado" : "Copiar estrutura"))), /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Regras de organiza\xE7\xE3o"), /* @__PURE__ */ React.createElement("ol", { className: "steps" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "Um documento mestre."), " Todos os textos dos campos a a k em um arquivo, na ordem do formul\xE1rio, com o limite de caracteres de cada campo copiado do sistema. S\xF3 depois se cola no sistema."), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "Uma vers\xE3o valendo."), " Sufixo v01, v02. Quem edita avisa. Congele em 02/12."), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "Cadeia de coer\xEAncia."), " Problema, funcionalidade, atividade do cronograma, rubrica do or\xE7amento, entreg\xE1vel. Se uma ponta n\xE3o tem a seguinte, o avaliador nota."), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "Toda afirma\xE7\xE3o tem prova."), " N\xFAmero com fonte e ano, est\xE1gio atual com evid\xEAncia numerada (E01, E02), custo com cota\xE7\xE3o."), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "Nomes que se ordenam."), " Prefixo num\xE9rico nas pastas e data no formato 2026-11-25 nos arquivos. Para a contrata\xE7\xE3o, siga o padr\xE3o 14.1-a a 14.1-o exigido pelo edital."), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "Rotina curta."), " 15 minutos por dia para atualizar a aba Plano e destravar quem est\xE1 parado.")))), /* @__PURE__ */ React.createElement("section", { className: "card" }, /* @__PURE__ */ React.createElement("h2", null, "Quem faz o qu\xEA"), /* @__PURE__ */ React.createElement("div", { className: "tbl-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "roles" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Papel"), /* @__PURE__ */ React.createElement("th", null, "Responsabilidade"), /* @__PURE__ */ React.createElement("th", null, "Quem"))), /* @__PURE__ */ React.createElement("tbody", null, PAPEIS.map((p) => /* @__PURE__ */ React.createElement("tr", { key: p[0] }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, p[0])), /* @__PURE__ */ React.createElement("td", null, p[1]), /* @__PURE__ */ React.createElement("td", { className: "fill" }, "Preencher"))))))));
}
const TAB_INFO = {
  resumo: ["In\xEDcio", "O essencial do edital, o que conferir antes de escrever e o que pode eliminar a proposta."],
  tempo: ["Linha do tempo e atividades", "Tr\xEAs dias at\xE9 o envio, com as atividades de cada dia."],
  plano: ["Plano at\xE9 04/12", "Cinco blocos de trabalho, do primeiro dia ao envio."],
  cronograma: ["Datas oficiais", "Todo o cronograma do item 11, com a etapa atual em destaque."],
  documentos: ["Documentos", "O que enviar agora e o que reunir para a contrata\xE7\xE3o."],
  informacoes: ["Nota e crit\xE9rios", "Onde est\xE1 a nota e o que reunir para cada campo."],
  orcamento: ["Regras do or\xE7amento", "Limites e regras do edital. O or\xE7amento em si \xE9 preenchido na aba Perguntas e campos."],
  organizacao: ["Organiza\xE7\xE3o", "Pastas, regras de trabalho e pap\xE9is da equipe."],
  perguntas: ["Perguntas e campos", "Responda as 20 Perguntas Flash e monte os campos do formul\xE1rio real do sistema."]
};
function CopyBtn({ text, label, ghost }) {
  const [s, setS] = useState("");
  const click = () => {
    const done = (ok) => {
      setS(ok ? "ok" : "fail");
      setTimeout(() => setS(""), 2600);
    };
    try {
      navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    } catch (e) {
      done(false);
    }
  };
  return /* @__PURE__ */ React.createElement("button", { type: "button", className: "btn" + (ghost ? " ghost" : ""), onClick: click }, s === "ok" ? "Copiado" : s === "fail" ? "N\xE3o copiou. Selecione o texto" : label || "Copiar");
}
function Progress() {
  const { checks } = useContext(Ctx);
  const done = ALL_IDS.filter((id) => checks[id]).length;
  const pct = Math.round(done / ALL_IDS.length * 100);
  return /* @__PURE__ */ React.createElement("div", { className: "prog", "aria-label": "Progresso: " + done + " de " + ALL_IDS.length + " itens" }, /* @__PURE__ */ React.createElement("div", { className: "prog-t" }, /* @__PURE__ */ React.createElement("div", { className: "prog-f", style: { width: pct + "%" } })), /* @__PURE__ */ React.createElement("span", null, done, " de ", ALL_IDS.length, " itens marcados"));
}


/* ===== Componentes da versão landing page ===== */

const PLAN_TASKS = PLANO.reduce((a, b) => a.concat(b.tasks.map((t) => ({ id: t[0], text: t[1], refs: t[2], block: b }))), []);
const firstPending = (checks) => PLAN_TASKS.find((t) => !checks[t.id]) || null;

/* Os itens marcados continuam na lista, na mesma posição, só preenchidos.
   O bloco exibido só muda quando todos os seus itens estiverem marcados. */
function Proximos() {
  const { checks } = useContext(Ctx);
  const cur = PLANO.find((b) => b.tasks.some((t) => !checks[t[0]])) || PLANO[PLANO.length - 1];
  const done = cur.tasks.filter((t) => checks[t[0]]).length;
  return (
    <section className="card accent">
      <h2>
        Próximos passos <Tag kind="sugestao" />
      </h2>
      <p className="lede">
        {cur.titulo} · {cur.faixa} · {done} de {cur.tasks.length} concluídos. O que você marca fica aqui, preenchido, no mesmo lugar.
      </p>
      <div className="checks">
        {cur.tasks.map((t) => (
          <Check key={t[0]} id={t[0]} refs={t[2]}>
            {t[1]}
          </Check>
        ))}
      </div>
    </section>
  );
}

function Hero() {
  const { checks, go } = useContext(Ctx);
  const next = firstPending(checks);
  return (
    <section className="hero glass">
      <div className="hero-t">
        <div className="eyebrow">Edital FAPEAL nº 06/2026 · 2ª retificação de 23/10/2026</div>
        <h1>Centelha Alagoas, Fase 2: Projeto de Fomento</h1>
        <p>Guia de preparação da proposta, da submissão à contratação: prazos, documentos, regras do orçamento e as perguntas do formulário num só lugar.</p>
        <Progress />
        <div className="btns">
          <button type="button" className="btn" onClick={() => go("plano")}>
            Ver o plano
          </button>
          <button type="button" className="btn ghost" onClick={() => go("cronograma")}>
            Datas oficiais
          </button>
        </div>
      </div>
      <Countdown />
      <div className="hero-next">
        <div className="hero-next-l">Próximo passo pendente</div>
        {next ? (
          <>
            <div className="hero-next-t">{next.text}</div>
            <div className="hero-next-m">
              {next.block.titulo} · {next.block.faixa} <Ref>{next.refs}</Ref>
            </div>
          </>
        ) : (
          <div className="hero-next-t">Todos os passos do plano estão marcados.</div>
        )}
      </div>
    </section>
  );
}

function Resumo() {
  return (
    <>
      <section aria-label="Resumo do programa">
        <h2 className="sec-t">Resumo do programa</h2>
        <div className="facts scroll-row">
          {FACTS.map((f) => (
            <div className="fact" key={f[0]}>
              <div className="fact-l">{f[0]}</div>
              <div className="fact-v">{f[1]}</div>
              <div className="fact-s">{f[2]}</div>
            </div>
          ))}
        </div>
      </section>
      <Proximos />
      <div className="cols">
        <section className="card">
          <h2>
            Confirme antes de escrever <Tag kind="edital" />
          </h2>
          <p className="lede">Se algum item falhar, ele pode derrubar a proposta depois da avaliação. Marque cada um quando conferir.</p>
          <div className="checks">
            {ELEG.map((e) => (
              <Check key={e[0]} id={e[0]} refs={e[2]}>
                {e[1]}
              </Check>
            ))}
          </div>
        </section>
        <section className="card">
          <h2>
            O que elimina ou desclassifica <Tag kind="edital" />
          </h2>
          <ul className="risk">
            {RISCOS.map((r, i) => (
              <li key={i}>
                <span>{r[0]}</span> <Ref>{r[1]}</Ref>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="card">
        <h2>Canais oficiais</h2>
        <div className="links">
          <div>
            <strong>Sistema Centelha AL</strong>
            <a href="https://al.programacentelha.com.br" target="_blank" rel="noreferrer">
              al.programacentelha.com.br
            </a>
            <span>Envio das propostas e consulta de notas e pareceres.</span>
          </div>
          <div>
            <strong>Site do programa</strong>
            <a href="https://programacentelha.com.br/al/" target="_blank" rel="noreferrer">
              programacentelha.com.br/al
            </a>
            <span>Versões atualizadas do cronograma.</span>
          </div>
          <div>
            <strong>Dúvidas e recursos</strong>
            <a href="https://www.helpdeskcentelha.com.br/al" target="_blank" rel="noreferrer">
              helpdeskcentelha.com.br/al
            </a>
            <span>E-mail: centelha.alagoas@gmail.com. Resposta em até 72 horas úteis.</span>
          </div>
          <div>
            <strong>FAPEAL</strong>
            <a href="https://www.fapeal.br" target="_blank" rel="noreferrer">
              www.fapeal.br
            </a>
            <span>Divulgação dos resultados.</span>
          </div>
        </div>
      </section>
    </>
  );
}

function downloadJson(obj, name) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function SaveBar({ saved }) {
  if (!saved) return null;
  const hh = saved.at.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return saved.ok ? (
    <p className="savebar ok" role="status">Tudo o que você escreve é salvo automaticamente neste navegador. Último salvamento às {hh}.</p>
  ) : (
    <p className="savebar bad" role="alert">Este navegador bloqueou o salvamento (modo privado ou armazenamento desativado). Use Opções, Exportar progresso para não perder o que escreveu.</p>
  );
}

function App() {
  const initial = useMemo(loadStore, []);
  const [checks, setChecks] = useState(initial.checks || {});
  const [orc, setOrc] = useState(initial.orc || ORC_INICIAL());
  const [crono, setCrono] = useState(initial.crono || CRONO_INICIAL());
  const [flash, setFlash] = useState(initial.flash || {});
  const [fields, setFields] = useState(initial.fields || {});
  const [menu, setMenu] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const [msg, setMsg] = useState("");
  const [saved, setSaved] = useState(null);
  const menuRef = useRef(null);
  const fileRef = useRef(null);

  const readHash = () => {
    const hs = (location.hash || "").replace("#", "");
    if (hs === "formulario") return PERGUNTAS;
    return ROUTES.indexOf(hs) > -1 ? hs : "resumo";
  };
  const [tab, setTab] = useState(readHash);
  useEffect(() => {
    const f = () => {
      setTab(readHash());
      try {
        window.scrollTo({ top: 0 });
      } catch (e) {}
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    const ok = saveStore({ checks, orc, crono, flash, fields });
    setSaved({ ok, at: new Date() });
  }, [checks, orc, crono, flash, fields]);
  useEffect(() => {
    try {
      const el = document.getElementById("tab-" + tab);
      if (el) el.scrollIntoView({ inline: "center", block: "nearest" });
    } catch (e) {}
  }, [tab]);
  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenu(false);
        setAskReset(false);
      }
    };
    const esc = (e) => {
      if (e.key === "Escape") {
        setMenu(false);
        setAskReset(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);

  const go = (id) => {
    try {
      if (location.hash === "#" + id) {
        setTab(id);
        window.scrollTo({ top: 0 });
      } else location.hash = id;
    } catch (e) {
      setTab(id);
    }
  };
  const toggle = (id) => setChecks((c) => Object.assign({}, c, { [id]: !c[id] }));
  const resetAll = () => {
    setChecks({});
    setOrc(ORC_INICIAL());
    setCrono(CRONO_INICIAL());
    setFlash({});
    setFields({});
    setAskReset(false);
    setMenu(false);
    try {
      localStorage.removeItem(STORE_KEY);
    } catch (e) {}
    setMsg("Página redefinida.");
  };
  const exportAll = () => {
    downloadJson({ app: "centelha-al-fase2", v: 3, checks, orc, crono, flash, fields }, "centelha-progresso.json");
    setMenu(false);
    setMsg("Progresso exportado.");
  };
  const importAll = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(String(rd.result));
        if (!o || o.app !== "centelha-al-fase2" || typeof o.checks !== "object") throw new Error("formato");
        setChecks(o.checks || {});
        if (Array.isArray(o.orc)) setOrc(o.orc);
        if (Array.isArray(o.crono) && o.crono.length) setCrono(o.crono);
        if (o.flash && typeof o.flash === "object") setFlash(o.flash);
        if (o.fields && typeof o.fields === "object") setFields(o.fields);
        setMsg("Progresso importado.");
      } catch (err) {
        setMsg("Arquivo não reconhecido. Use um arquivo exportado por esta página.");
      }
      setMenu(false);
    };
    rd.readAsText(file);
  };
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 3600);
    return () => clearTimeout(t);
  }, [msg]);

  const head = TAB_INFO[tab];
  const isPerg = tab === PERGUNTAS;
  return (
    <Ctx.Provider value={{ checks, toggle, go }}>
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="topbar glass">
        <a className="tb-brand" href="#resumo" onClick={() => go("resumo")}>
          <span className="brand-dot" aria-hidden="true" />
          <span className="tb-brand-t">
            <strong>Centelha AL</strong>
            <span>Fase 2 · Projeto de Fomento</span>
          </span>
        </a>
        <nav className="tb-nav tb-main" aria-label="Áreas">
          <a href="#resumo" aria-current={!isPerg ? "page" : undefined} className={!isPerg ? "on" : ""} onClick={(e) => { e.preventDefault(); go(isPerg ? "resumo" : tab); }}>
            Informações
          </a>
          <a href="#perguntas" aria-current={isPerg ? "page" : undefined} className={isPerg ? "on" : ""} onClick={(e) => { e.preventDefault(); go(PERGUNTAS); }}>
            Perguntas e campos
          </a>
        </nav>
        <div className="tb-menu" ref={menuRef}>
          <button type="button" className="btn ghost" aria-haspopup="true" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            Opções
          </button>
          {menu ? (
            <div className="menu-pop glass" role="menu">
              <p className="note">As marcações e os textos ficam salvos só neste navegador.</p>
              <button type="button" role="menuitem" className="menu-it" onClick={exportAll}>
                Exportar progresso
              </button>
              <button type="button" role="menuitem" className="menu-it" onClick={() => fileRef.current && fileRef.current.click()}>
                Importar progresso
              </button>
              {askReset ? (
                <div className="reset-row">
                  <span>Apagar marcações, orçamento e respostas?</span>
                  <button type="button" className="btn" onClick={resetAll}>
                    Sim, apagar
                  </button>
                  <button type="button" className="btn ghost" onClick={() => setAskReset(false)}>
                    Cancelar
                  </button>
                </div>
              ) : (
                <button type="button" role="menuitem" className="menu-it danger" onClick={() => setAskReset(true)}>
                  Redefinir página
                </button>
              )}
            </div>
          ) : null}
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr" tabIndex={-1} onChange={importAll} />
        </div>
      </header>

      {!isPerg ? (
        <nav className="subnav scroll-x" aria-label="Seções de informações">
          {TABS.map((t) => (
            <a key={t[0]} id={"tab-" + t[0]} href={"#" + t[0]} aria-current={tab === t[0] ? "page" : undefined} className={tab === t[0] ? "on" : ""} onClick={(e) => { e.preventDefault(); go(t[0]); }}>
              {t[1]}
            </a>
          ))}
        </nav>
      ) : null}

      <div className="shell">
        {tab === "resumo" ? (
          <Hero />
        ) : (
          <>
            <div className="strip glass">
              <Countdown compact />
              <Progress />
            </div>
            <div className="tabhead">
              <h2>{head[0]}</h2>
              <p>{head[1]}</p>
            </div>
          </>
        )}
        <main className="panel" id="conteudo" tabIndex={-1}>
          {tab === "resumo" && <Resumo />}
          {tab === "plano" && <Plano />}
          {tab === "cronograma" && <Cronograma />}
          {tab === "documentos" && <Documentos />}
          {tab === "tempo" && <Timeline Check={Check} Tag={Tag} checks={checks} go={go} />}
          {tab === "informacoes" && <Informacoes />}
          {tab === "orcamento" && <OrcamentoInfo />}
          {tab === PERGUNTAS && <SaveBar saved={saved} />}
          {tab === PERGUNTAS && <Respostas Ctx={Ctx} CopyBtn={CopyBtn} flash={flash} setFlash={setFlash} fields={fields} setFields={setFields} plan={{ orc, setOrc, crono, setCrono }} />}
          {tab === "organizacao" && <Organizacao />}
        </main>
        <footer className="foot">
          Fonte: Edital FAPEAL nº 06/2026, Programa Centelha 3 Alagoas, 2ª retificação (23/10/2026). Os números entre parênteses são itens do edital. Em caso de divergência, vale o edital (22.8). Material de apoio independente, sem vínculo com a FAPEAL ou com o Programa Centelha.
        </footer>
      </div>
      <div className="toast" role="status" aria-live="polite">
        {msg}
      </div>
    </Ctx.Provider>
  );
}

export default App;
