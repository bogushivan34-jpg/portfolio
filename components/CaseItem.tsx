import Picture from "@/components/Picture";
import { CaseRecord, Lang, briefLabels } from "@/data/content";

export default function CaseItem({ item, lang }: { item: CaseRecord; lang: Lang }) {
  const details = item.ledger.details;
  const table = details?.table;
  const funnel = details?.funnel;
  const proofs = details?.proofs;
  const bodyRows = table ? table.rows.filter((row) => !row.isTotal) : [];
  const totalRows = table ? table.rows.filter((row) => row.isTotal) : [];
  /* how wide each picture is drawn, so the browser picks a file of that width and no bigger */
  const sizes = {
    "cols-1": "(max-width: 900px) 92vw, 880px",
    "cols-2": "(max-width: 900px) 92vw, 620px",
    "cols-3": "(max-width: 900px) 46vw, 400px",
    "cols-4": "(max-width: 900px) 46vw, 300px",
    "asym-3": "(max-width: 900px) 92vw, 660px",
  }[item.artifactsLayout];

  return (
    <article className="case" id={item.id}>
      {/* 1. The title, big, with its quiet meta to the right */}
      <header className="case-head">
        <h2>{item.title[lang]}</h2>
        <div className="case-meta">
          <span>{item.meta[lang]}</span>
          <span>{item.role[lang]}</span>
          {item.link && (
            <a href={item.link.url} target="_blank" rel="noopener noreferrer">
              {item.link.label} ↗
            </a>
          )}
        </div>
      </header>

      {/* 2. The brief as an article: задача, сделано, итог */}
      <dl className="brief">
        <div>
          <dt>{briefLabels.task[lang]}</dt>
          <dd>{item.brief.task[lang]}</dd>
        </div>
        <div>
          <dt>{briefLabels.done[lang]}</dt>
          <dd>{item.brief.done[lang]}</dd>
        </div>
        <div>
          <dt>{briefLabels.result[lang]}</dt>
          <dd>{item.brief.result[lang]}</dd>
        </div>
      </dl>

      {/* 3. The numbers, told as plain paragraphs - no ledger, no mini-table */}
      <div className="case-prose">
        <p className="accent-note" aria-hidden="true">
          {item.ledger.headLeft[lang]} · {item.ledger.headRight[lang]}
        </p>
        {item.ledger.lines.map((line, lineIdx) => (
          <p key={lineIdx}>
            {line[lang].map((part, partIdx) =>
              part.strong ? (
                <strong key={partIdx}>{part.text}</strong>
              ) : (
                <span key={partIdx}>{part.text}</span>
              ),
            )}
          </p>
        ))}

        {details && (
          <details>
            <summary>{details.summary[lang]}</summary>
            <div className="case-detail-body">
              {table && (
                <div className="table-scroll">
                  <table className="raw-table">
                    <caption className="visually-hidden">{table.caption[lang]}</caption>
                    <thead>
                      <tr>
                        <th scope="col">{table.columns[0][lang]}</th>
                        <th scope="col" className="n">
                          {table.columns[1][lang]}
                        </th>
                        <th scope="col" className="n">
                          {table.columns[2][lang]}
                        </th>
                        <th scope="col" className="n">
                          {table.columns[3][lang]}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {bodyRows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          <th scope="row">{row.label[lang]}</th>
                          <td className="n">
                            {typeof row.values[0] === "string" ? row.values[0] : row.values[0][lang]}
                          </td>
                          <td className="n">{row.values[1]}</td>
                          <td className="n">{row.values[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                    {totalRows.length > 0 && (
                      <tfoot>
                        {totalRows.map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            <th scope="row">{row.label[lang]}</th>
                            <td className="n">
                              {typeof row.values[0] === "string" ? row.values[0] : row.values[0][lang]}
                            </td>
                            <td className="n">{row.values[1]}</td>
                            <td className="n">{row.values[2]}</td>
                          </tr>
                        ))}
                      </tfoot>
                    )}
                  </table>
                </div>
              )}

              {funnel && (
                <>
                  <ul className="funnel">
                    {funnel.steps.map((step, stepIdx) => (
                      <li key={stepIdx}>
                        <span>{step.label[lang]}</span>
                        <span className="funnel-share">{step.share}</span>
                        <span className="step">{step.transition}</span>
                      </li>
                    ))}
                  </ul>
                  {funnel.note && <p className="note">{funnel.note[lang]}</p>}
                </>
              )}

              {proofs && proofs.length > 0 && (
                <div className="proofs">
                  {details.proofsLabel && <span>{details.proofsLabel[lang]}</span>}
                  {proofs.map((proof) => (
                    <a key={proof.href} href={proof.href} target="_blank" rel="noopener noreferrer">
                      {proof.label[lang]} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </details>
        )}
      </div>

      {/* 4. The work itself: pictures staggered, slightly tilted */}
      <div className={`artifacts ${item.artifactsLayout}`}>
        {item.artifacts.map((shot) => (
          <figure key={shot.src}>
            <Picture
              src={shot.src}
              alt={shot.alt[lang]}
              width={shot.width}
              height={shot.height}
              sizes={sizes}
              priority={shot.priority}
            />
            <figcaption>{shot.caption[lang]}</figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}
