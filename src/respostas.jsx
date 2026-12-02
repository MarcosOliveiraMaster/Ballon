import React, { useState, useContext } from "react";
import { TL, FLASH, FLASH_GROUPS, FLASH_MAX, SYS } from "./respostas-data.js";

/* Recebe o contexto e os componentes comuns do app por props, para evitar import circular. */

const prefixOf = (label) => {
  const m = /^([a-e](?:-[a-e])?\))/.exec(label || "");
  return m ? m[1] + " " : "";
};

/* Onde cada pergunta Flash é usada, derivado das receitas dos campos */
const USED_IN = (() => {
  const o = {};
  SYS.forEach((tab) =>
    tab.items.forEach((it) =>
      (it.from || []).forEach(([fid]) => {
        o[fid] = o[fid] || [];
        if (!o[fid].some((x) => x.id === it.id)) o[fid].push({ id: it.id, t: it.t, tab: tab.n });
      })
    )
  );
  return o;
})();

function compose(item, flash) {
  const parts = [];
  (item.from || []).forEach(([fid, label]) => {
    const a = ((flash[fid] || "") + "").trim();
    if (a) parts.push(prefixOf(label) + a);
  });
  return parts.join("\n\n");
}

function Timeline({ Check, Tag, checks, go }) {
  const today = new Date();
  const iso = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  return (
    <>
      <section className="card accent">
        <h2>Linha do tempo até o envio</h2>
        <p className="lede">
          Três dias, do rascunho ao envio. Marque cada atividade quando terminar: ela fica no lugar, só muda de cor. O prazo oficial é sexta-feira, 04/12, às 18h (Brasília), mas o ideal é enviar até 15h para ter margem se o sistema falhar.
        </p>
      </section>
      <div className="tl-row scroll-x" role="list">
        {TL.map((d) => {
          const done = d.tasks.filter((t) => checks[t[0]]).length;
          const isToday = d.iso === iso;
          const late = d.iso < iso && done < d.tasks.length;
          return (
            <article className={"card tl-day" + (isToday ? " now" : "") + (late ? " late" : "")} key={d.id} role="listitem">
              <header>
                <div className="tl-date">
                  <span>{d.wd}</span>
                  <strong>{d.date}</strong>
                </div>
                <div>
                  <h3>{d.title}</h3>
                  <div className="tl-meta">
                    <span className="pill">{done} de {d.tasks.length}</span>
                    {isToday ? <span className="pill pill-now">Hoje</span> : null}
                    {late ? <span className="pill tl-late">Pendente</span> : null}
                  </div>
                </div>
              </header>
              <div className="checks">
                {d.tasks.map((t) => (
                  <Check key={t[0]} id={t[0]} refs={t[2]} extra={<> <Tag kind={t[3]} /></>}>
                    {t[1]}
                  </Check>
                ))}
              </div>
            </article>
          );
        })}
      </div>
      <p className="note">
        As marcações ficam salvas só neste navegador. Para os campos de cada aba, vá em <button type="button" className="linklike" onClick={() => go("formulario", "perguntas")}>Perguntas e campos</button>.
      </p>
    </>
  );
}

function FlashBlock({ flash, setFlash }) {
  const answered = Object.keys(FLASH).filter((k) => (flash[k] || "").trim()).length;
  return (
    <section className="card">
      <div className="form-top">
        <div>
          <h2>Perguntas Flash <span className="pill">{answered} de 20</span></h2>
          <p className="lede">
            Respostas curtas, de uma a duas frases. Cada resposta alimenta vários campos oficiais, então você escreve uma vez e o sistema de rascunho reaproveita. Não se preocupe com o limite de caracteres aqui: ele vale nos campos da seção abaixo.
          </p>
        </div>
      </div>
      <div className="fl-prog" aria-hidden="true"><div style={{ width: answered / 20 * 100 + "%" }} /></div>
      {FLASH_GROUPS.map((g) => (
        <div className="fl-group" key={g.t}>
          <h3>{g.t}</h3>
          <div className="fl-grid">
            {g.ids.map((id) => {
              const q = FLASH[id];
              const val = flash[id] || "";
              const used = USED_IN[id] || [];
              return (
                <article className={"fl-q" + (val.trim() ? " has" : "")} key={id}>
                  <label htmlFor={"fl-" + id}>
                    <span className="fl-n">{q.n}</span>
                    <span>{q.q}</span>
                  </label>
                  <textarea
                    id={"fl-" + id}
                    className="txt"
                    rows={3}
                    maxLength={FLASH_MAX * 2}
                    placeholder={q.num ? "Inclua um número e a fonte, se tiver." : "Uma a duas frases."}
                    value={val}
                    onChange={(e) => setFlash((f) => Object.assign({}, f, { [id]: e.target.value }))}
                  />
                  <details>
                    <summary>Dica e onde entra</summary>
                    <p>{q.dica}</p>
                    {used.length ? (
                      <p className="fl-used">
                        {used.map((u) => (
                          <span className="tag tag-sugestao" key={u.id}>{u.tab}. {u.t}</span>
                        ))}
                      </p>
                    ) : null}
                  </details>
                  <div className="fl-foot">
                    <span className={"count-ch" + (val.length > FLASH_MAX ? " over" : "")}>
                      {val.length} caracteres{val.length > FLASH_MAX ? ", prefira algo mais curto" : ""}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

function FieldItem({ item, flash, fields, setField, go, CopyBtn }) {
  const f = fields[item.id] || {};
  const text = f.text || "";
  const lim = item.limit || 0;
  const over = lim && text.length > lim;
  const src = item.from || [];
  const got = src.filter(([fid]) => (flash[fid] || "").trim()).length;
  const draft = item.type === "text" ? compose(item, flash) : "";
  const [ask, setAsk] = useState(false);
  const apply = () => {
    setField(item.id, { text: draft });
    setAsk(false);
  };
  const onDraft = () => {
    if (text.trim() && text.trim() !== draft.trim()) setAsk(true);
    else apply();
  };
  const selected = item.type === "select" ? (item.opts.find((o) => o[0] === f.sel) || null) : null;
  return (
    <article className={"card fld" + (f.done ? " ready" : "")}>
      <header>
        <div>
          <h3>{item.t}</h3>
          {item.q ? <p className="info-p">{item.q}</p> : null}
        </div>
      </header>
      {item.hint ? <p className="note hint">{item.hint}</p> : null}

      {item.type === "text" ? (
        <>
          <textarea
            id={"fd-" + item.id}
            className="txt"
            rows={Math.min(14, Math.max(6, Math.round(lim / 150)))}
            placeholder="Escreva aqui ou use Montar rascunho."
            aria-label={item.t}
            value={text}
            onChange={(e) => setField(item.id, { text: e.target.value })}
          />
          <div className="fld-bar">
            <span className={"count-ch" + (over ? " over" : "")}>
              {text.length} de {lim} caracteres{over ? ", passou " + (text.length - lim) : ""}
            </span>
            {src.length ? <span className="cover">{got} de {src.length} respostas Flash usadas</span> : null}
            <label className="ready-c" htmlFor={"rd-" + item.id}>
              <input id={"rd-" + item.id} type="checkbox" checked={!!f.done} onChange={() => setField(item.id, { done: !f.done })} />
              Pronto para colar
            </label>
          </div>
          <div className="btns">
            <button type="button" className="btn" disabled={!draft} onClick={onDraft} title={draft ? "" : "Responda antes as perguntas Flash ligadas a este campo"}>
              Montar rascunho
            </button>
            <CopyBtn text={text} label="Copiar campo" ghost />
          </div>
          {ask ? (
            <div className="ask-row" role="alert">
              <span>Este campo já tem texto. Substituir pelo rascunho montado das respostas Flash?</span>
              <button type="button" className="btn" onClick={apply}>Substituir</button>
              <button type="button" className="btn ghost" onClick={() => setAsk(false)}>Manter o meu</button>
            </div>
          ) : null}
          {!draft && src.length ? <p className="note">Nenhuma resposta Flash ligada a este campo ainda. Ele usa: {src.map((s) => FLASH[s[0]].n + ". " + s[1]).join("; ")}.</p> : null}
        </>
      ) : null}

      {item.type === "select" ? (
        <>
          <select id={"fd-" + item.id} aria-label={item.t} value={f.sel || ""} onChange={(e) => setField(item.id, { sel: e.target.value })}>
            <option value="">Escolher</option>
            {item.opts.map((o) => (
              <option key={o[0]} value={o[0]}>{o[1]}</option>
            ))}
          </select>
          {selected && selected[2] ? <p className="note">{selected[2]}</p> : null}
          <div className="fld-bar">
            <label className="ready-c" htmlFor={"rd-" + item.id}>
              <input id={"rd-" + item.id} type="checkbox" checked={!!f.done} onChange={() => setField(item.id, { done: !f.done })} />
              Marcado no sistema
            </label>
          </div>
        </>
      ) : null}

      {item.type === "url" ? (
        <>
          <input id={"fd-" + item.id} className="txt" type="url" inputMode="url" aria-label={item.t} placeholder="https://youtu.be/... (Não Listado ou Público) ou link do Vimeo" value={text} onChange={(e) => setField(item.id, { text: e.target.value })} />
          <div className="fld-bar">
            <label className="ready-c" htmlFor={"rd-" + item.id}>
              <input id={"rd-" + item.id} type="checkbox" checked={!!f.done} onChange={() => setField(item.id, { done: !f.done })} />
              Link testado em janela anônima
            </label>
          </div>
        </>
      ) : null}

      {item.type === "note" ? (
        <>
          <p className="info-p">{item.text}</p>
          <div className="fld-bar">
            <label className="ready-c" htmlFor={"rd-" + item.id}>
              <input id={"rd-" + item.id} type="checkbox" checked={!!f.done} onChange={() => setField(item.id, { done: !f.done })} />
              Feito no sistema
            </label>
          </div>
          {item.action === "orcamento" ? (
            <div className="btns"><button type="button" className="btn ghost" onClick={() => go("orcamento")}>Abrir a aba Orçamento</button></div>
          ) : null}
          {item.action === "declaracao" ? (
            <div className="btns"><button type="button" className="btn ghost" onClick={() => go("anexos")}>Abrir modelos de declaração</button></div>
          ) : null}
        </>
      ) : null}

      {src.length && item.type !== "text" ? (
        <details className="fl-ref">
          <summary>Respostas Flash que ajudam</summary>
          <ul>
            {src.map(([fid, label]) => (
              <li key={fid}>
                <strong>{FLASH[fid].n}. {label}:</strong> {(flash[fid] || "").trim() || <em>ainda sem resposta</em>}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </article>
  );
}

function Fields({ flash, fields, setField, go, CopyBtn }) {
  const textItems = SYS.reduce((a, t) => a.concat(t.items.filter((i) => i.type === "text")), []);
  const filled = textItems.filter((i) => ((fields[i.id] || {}).text || "").trim()).length;
  const all = SYS.map((t) => {
    const body = t.items
      .filter((i) => i.type === "text" || i.type === "url")
      .map((i) => "### " + i.t + "\n" + (((fields[i.id] || {}).text || "").trim() || "[a preencher]"))
      .join("\n\n");
    return body ? "## " + t.n + ". " + t.t + "\n\n" + body : "";
  }).filter(Boolean).join("\n\n");
  const [open, setOpen] = useState("solucao");
  return (
    <section className="card">
      <div className="form-top">
        <div>
          <h2>Campos do sistema <span className="pill">{filled} de {textItems.length} textos</span></h2>
          <p className="lede">
            As dez abas do formulário oficial, na ordem do sistema, com a pergunta e o limite de caracteres reais. Use Montar rascunho para combinar as respostas Flash em cada campo e depois ajuste o texto. Quando estiver bom, copie e cole no sistema.
          </p>
        </div>
        <CopyBtn text={all} label="Copiar todos os textos" />
      </div>
      <div className="sys-tabs scroll-x" role="tablist" aria-label="Abas do formulário">
        {SYS.map((t) => {
          const its = t.items;
          const dn = its.filter((i) => (fields[i.id] || {}).done).length;
          return (
            <button key={t.k} type="button" role="tab" aria-selected={open === t.k} className={"sys-tab" + (open === t.k ? " on" : "") + (dn === its.length ? " full" : "")} onClick={() => setOpen(t.k)}>
              <span>{t.n}</span> {t.t}
            </button>
          );
        })}
      </div>
      {SYS.filter((t) => t.k === open).map((t) => (
        <div className="fld-list" key={t.k}>
          {t.items.map((it) => (
            <FieldItem key={it.id} item={it} flash={flash} fields={fields} setField={setField} go={go} CopyBtn={CopyBtn} />
          ))}
        </div>
      ))}
    </section>
  );
}

export default function Respostas({ Ctx, Check, Tag, CopyBtn, flash, setFlash, fields, setFields }) {
  const { checks, go } = useContext(Ctx);
  const readSec = () => (location.hash.indexOf("perguntas") > -1 ? "perguntas" : "tempo");
  const [sec, setSec] = useState(readSec);
  const setField = (id, patch) => setFields((f) => Object.assign({}, f, { [id]: Object.assign({}, f[id] || {}, patch) }));
  const flashDone = Object.keys(FLASH).filter((k) => (flash[k] || "").trim()).length;
  const pick = (s) => {
    setSec(s);
    try { window.scrollTo({ top: 0 }); } catch (e) {}
  };
  const goSec = (id, s) => {
    if (s) pick(s);
    else go(id);
  };
  return (
    <>
      <div className="seg" role="tablist" aria-label="Seções do formulário">
        <button type="button" role="tab" aria-selected={sec === "tempo"} className={"seg-b" + (sec === "tempo" ? " on" : "")} onClick={() => pick("tempo")}>
          <span className="seg-n">1</span> Linha do tempo e atividades
        </button>
        <button type="button" role="tab" aria-selected={sec === "perguntas"} className={"seg-b" + (sec === "perguntas" ? " on" : "")} onClick={() => pick("perguntas")}>
          <span className="seg-n">2</span> Perguntas e campos <span className="pill">{flashDone}/20</span>
        </button>
      </div>
      {sec === "tempo" ? (
        <Timeline Check={Check} Tag={Tag} checks={checks} go={goSec} />
      ) : (
        <>
          <FlashBlock flash={flash} setFlash={setFlash} />
          <Fields flash={flash} fields={fields} setField={setField} go={go} CopyBtn={CopyBtn} />
        </>
      )}
    </>
  );
}
