import React from "react";

/* Cronograma físico e Orçamento, com a estrutura do formulário real do Sistema Centelha AL.
   Os dados ficam só no navegador de quem usa. */

const brl = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* ===== Cronograma físico: até 10 etapas, 5 atividades cada ===== */
export const MAX_ETAPAS = 10;
export const NUM_ATIV = 5;
const novaAtiv = () => ({ nome: "", desc: "", ind: "", ini: "", fim: "" });
export const novaEtapa = () => ({ id: Date.now() + Math.random(), at: Array.from({ length: NUM_ATIV }, novaAtiv) });
export const CRONO_INICIAL = () => [novaEtapa()];

const DATA_RE = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;
const validaData = (s) => {
  const m = DATA_RE.exec(s);
  if (!m) return false;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1;
};
const toDate = (s) => {
  const m = DATA_RE.exec(s);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
};

function Counter({ n, lim }) {
  return <span className={"count-ch" + (n > lim ? " over" : "")}>{n} de {lim}</span>;
}

export function CronoBuilder({ crono, setCrono }) {
  const upd = (ei, ai, patch) =>
    setCrono((c) => c.map((e, i) => (i !== ei ? e : Object.assign({}, e, { at: e.at.map((a, j) => (j !== ai ? a : Object.assign({}, a, patch))) }))));
  const preenchidas = crono.reduce((n, e) => n + e.at.filter((a) => a.nome.trim()).length, 0);
  return (
    <div className="bld">
      <p className="note">
        {crono.length} de {MAX_ETAPAS} etapas, {preenchidas} atividades com nome. Cada etapa aceita até {NUM_ATIV} atividades principais, para o período de 12 meses.
      </p>
      {crono.map((e, ei) => {
        const lDesc = ei === 0 ? 500 : 1000;
        const lInd = ei === 0 ? 200 : 1000;
        const n = e.at.filter((a) => a.nome.trim()).length;
        return (
          <details className="etapa" key={e.id} open={ei === 0}>
            <summary>
              <span className="etapa-n">{ei + 1}</span> Etapa {ei + 1} <span className="pill">{n} de {NUM_ATIV} atividades</span>
            </summary>
            <div className="ativs scroll-x">
              {e.at.map((a, ai) => {
                const okI = !a.ini || validaData(a.ini);
                const okF = !a.fim || validaData(a.fim);
                const di = toDate(a.ini), df = toDate(a.fim);
                const ordem = !(di && df) || df >= di;
                return (
                  <div className="ativ" key={ai}>
                    <h4>Atividade {ai + 1}</h4>
                    <label htmlFor={`cr-${e.id}-${ai}-n`}>Nome da atividade <Counter n={a.nome.length} lim={150} /></label>
                    <input id={`cr-${e.id}-${ai}-n`} type="text" value={a.nome} onChange={(x) => upd(ei, ai, { nome: x.target.value })} />
                    <label htmlFor={`cr-${e.id}-${ai}-d`}>Descrição da atividade <Counter n={a.desc.length} lim={lDesc} /></label>
                    <textarea id={`cr-${e.id}-${ai}-d`} rows={4} value={a.desc} onChange={(x) => upd(ei, ai, { desc: x.target.value })} />
                    <label htmlFor={`cr-${e.id}-${ai}-i`}>Indicadores da atividade <Counter n={a.ind.length} lim={lInd} /></label>
                    <textarea id={`cr-${e.id}-${ai}-i`} rows={3} value={a.ind} onChange={(x) => upd(ei, ai, { ind: x.target.value })} />
                    <div className="datas">
                      <div>
                        <label htmlFor={`cr-${e.id}-${ai}-s`}>Início</label>
                        <input id={`cr-${e.id}-${ai}-s`} type="text" inputMode="numeric" maxLength={10} placeholder="DD/MM/AAAA" aria-invalid={!okI} value={a.ini} onChange={(x) => upd(ei, ai, { ini: x.target.value })} />
                      </div>
                      <div>
                        <label htmlFor={`cr-${e.id}-${ai}-f`}>Fim</label>
                        <input id={`cr-${e.id}-${ai}-f`} type="text" inputMode="numeric" maxLength={10} placeholder="DD/MM/AAAA" aria-invalid={!okF} value={a.fim} onChange={(x) => upd(ei, ai, { fim: x.target.value })} />
                      </div>
                    </div>
                    {!okI || !okF ? <p className="warn-t">Use o formato DD/MM/AAAA, com uma data que exista.</p> : null}
                    {okI && okF && !ordem ? <p className="warn-t">O fim vem antes do início.</p> : null}
                  </div>
                );
              })}
            </div>
            {ei > 0 ? (
              <div className="btns">
                <button type="button" className="btn ghost" onClick={() => setCrono((c) => c.filter((_, i) => i !== ei))}>Remover etapa {ei + 1}</button>
              </div>
            ) : null}
          </details>
        );
      })}
      <div className="btns">
        <button type="button" className="btn" disabled={crono.length >= MAX_ETAPAS} onClick={() => setCrono((c) => c.concat([novaEtapa()]))}>
          Adicionar nova etapa
        </button>
      </div>
    </div>
  );
}

/* ===== Orçamento: custeio e capital ===== */
export const RUB_CUSTEIO = [
  "Diárias ou despesas de hospedagem, alimentação e locomoção",
  "Passagens aéreas e/ou terrestres nacionais",
  "Material de consumo",
  "Serviços de Terceiros de Pessoa Física",
  "Serviços de Terceiros de Pessoa Jurídica",
  "Pró-labore dos sócios"
];
export const RUB_CAPITAL = ["Equipamentos e material permanente"];
const ORIGENS = ["Subvenção", "Contrapartida"];
const novoItem = (tipo) => ({ id: Date.now() + Math.random(), tipo, rub: tipo === "capital" ? RUB_CAPITAL[0] : RUB_CUSTEIO[0], origem: "Subvenção", desc: "", qtd: "", vu: "" });
export const ORC_INICIAL = () => [];

const totalItem = (i) => (Number(i.qtd) || 0) * (Number(i.vu) || 0);
const soma = (itens, tipo, origem) => itens.filter((i) => i.tipo === tipo && (!origem || i.origem === origem)).reduce((a, i) => a + totalItem(i), 0);

export function OrcBuilder({ orc, setOrc }) {
  const upd = (id, patch) => setOrc((o) => o.map((i) => (i.id === id ? Object.assign({}, i, patch) : i)));
  const cs = soma(orc, "custeio", "Subvenção"), cc = soma(orc, "custeio", "Contrapartida");
  const ks = soma(orc, "capital", "Subvenção"), kc = soma(orc, "capital", "Contrapartida");
  const sub = cs + ks, cp = cc + kc, geral = sub + cp;
  const cpMin = sub * 0.05;
  const checks = [
    [sub <= 8e4, "Subvenção até R$ 80.000", brl(sub) + " de R$ 80.000"],
    [cp >= cpMin, "Contrapartida de pelo menos 5% da subvenção", brl(cp) + " para um mínimo de " + brl(cpMin)]
  ];
  const lista = (tipo) =>
    orc.filter((i) => i.tipo === tipo).map((i) => (
      <div className="oi" key={i.id}>
        <div className="oi-g">
          <div>
            <label htmlFor={"oi-r-" + i.id}>Rubrica</label>
            <select id={"oi-r-" + i.id} value={i.rub} onChange={(e) => upd(i.id, { rub: e.target.value })}>
              {(tipo === "capital" ? RUB_CAPITAL : RUB_CUSTEIO).map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={"oi-o-" + i.id}>Origem do recurso</label>
            <select id={"oi-o-" + i.id} value={i.origem} onChange={(e) => upd(i.id, { origem: e.target.value })}>
              {ORIGENS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor={"oi-d-" + i.id}>Descrição e justificativa</label>
        <textarea id={"oi-d-" + i.id} rows={2} value={i.desc} onChange={(e) => upd(i.id, { desc: e.target.value })} />
        <div className="oi-g oi-n">
          <div>
            <label htmlFor={"oi-q-" + i.id}>Quantidade</label>
            <input id={"oi-q-" + i.id} type="number" min="0" inputMode="decimal" value={i.qtd} onChange={(e) => upd(i.id, { qtd: e.target.value })} />
          </div>
          <div>
            <label htmlFor={"oi-v-" + i.id}>Valor unitário (R$)</label>
            <input id={"oi-v-" + i.id} type="number" min="0" step="0.01" inputMode="decimal" value={i.vu} onChange={(e) => upd(i.id, { vu: e.target.value })} />
          </div>
          <div>
            <span className="lbl">Valor total</span>
            <strong className="oi-t">{brl(totalItem(i))}</strong>
          </div>
        </div>
        <button type="button" className="btn ghost" onClick={() => setOrc((o) => o.filter((x) => x.id !== i.id))}>Remover item</button>
      </div>
    ));
  return (
    <div className="bld">
      <div className="verdicts">
        {checks.map((c, i) => (
          <div className={"verdict " + (c[0] ? "ok" : "crit")} key={i}>
            <span className="pill">{c[0] ? "Dentro" : "Fora"}</span>
            <div><strong>{c[1]}</strong><span>{c[2]}</span></div>
          </div>
        ))}
      </div>
      <h4 className="oi-h">Itens de custeio</h4>
      <div className="oi-list">{lista("custeio")}</div>
      <div className="btns"><button type="button" className="btn" onClick={() => setOrc((o) => o.concat([novoItem("custeio")]))}>Adicionar custeio</button></div>
      <h4 className="oi-h">Itens de capital</h4>
      <div className="oi-list">{lista("capital")}</div>
      <div className="btns"><button type="button" className="btn" onClick={() => setOrc((o) => o.concat([novoItem("capital")]))}>Adicionar capital</button></div>
      <div className="tbl-wrap">
        <table className="budget tot">
          <thead><tr><th></th><th className="num">Subvenção</th><th className="num">Contrapartida</th><th className="num">Total</th></tr></thead>
          <tbody>
            <tr><td>Custeio</td><td className="num">{brl(cs)}</td><td className="num">{brl(cc)}</td><td className="num">{brl(cs + cc)}</td></tr>
            <tr><td>Capital</td><td className="num">{brl(ks)}</td><td className="num">{brl(kc)}</td><td className="num">{brl(ks + kc)}</td></tr>
          </tbody>
          <tfoot><tr><td>Total geral</td><td className="num">{brl(sub)}</td><td className="num">{brl(cp)}</td><td className="num">{brl(geral)}</td></tr></tfoot>
        </table>
      </div>
      <p className="note">Inclua só itens financiáveis: o que não for será glosado. Faça o levantamento de preços de mercado antes de preencher.</p>
    </div>
  );
}

export function orcTexto(orc) {
  return orc
    .map((i) => `- ${i.tipo === "capital" ? "Capital" : "Custeio"} | ${i.rub} | ${i.origem} | ${i.desc || "sem descrição"} | ${i.qtd || 0} x ${brl(i.vu)} = ${brl(totalItem(i))}`)
    .join("\n");
}
