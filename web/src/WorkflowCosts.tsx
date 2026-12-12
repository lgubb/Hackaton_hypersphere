import { useEffect, useState } from 'react'
import { costRoles, spent, type RunCost } from '../../shared/run-cost'
import type { Role } from '../../shared/story'
import { storyRequest } from './story-api'

const dollars = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'code',
  minimumFractionDigits: 4,
  maximumFractionDigits: 5,
})
const euros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 3,
})
function amount(calls: RunCost['charges']) {
  const { usd, missing } = spent(calls)
  if (missing === calls.length && missing > 0) return 'Coût inconnu'
  return dollars.format(usd) + (missing ? ' (partiel)' : '')
}

function RunColumn({ run, role }: { run: RunCost; role: Role }) {
  const charges = run.charges.filter((c) => c.role === role)
  const models = [...new Set(charges.map((c) => c.model))]
  return (
    <td>
      {!models.length
        ? 'Aucun appel'
        : models.map((model) => {
            const calls = charges.filter((c) => c.model === model)
            return (
              <div key={model}>
                <strong>{amount(calls)}</strong>
                <small>
                  {model.split('/').at(-1)} · {calls.length} appel
                  {calls.length > 1 ? 's' : ''}
                </small>
              </div>
            )
          })}
    </td>
  )
}
function configKey(run: RunCost) {
  return [
    ...new Set(
      run.charges
        .filter((c) => c.role === 'auteur' || c.role === 'relecture')
        .map((c) => c.role + '=' + c.model),
    ),
  ]
    .sort()
    .join(',')
}
function RunSelect({
  label,
  runs,
  value,
  onChange,
}: {
  label: string
  runs: RunCost[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {runs.map((r) => (
          <option key={r.key} value={r.key}>
            {r.title} · Lettre {r.chapter} · {r.versions} V
          </option>
        ))}
      </select>
    </label>
  )
}
export function WorkflowCosts() {
  const [runs, setRuns] = useState<RunCost[]>()
  const [error, setError] = useState('')
  const [first, setFirst] = useState(''),
    [second, setSecond] = useState('')
  useEffect(() => {
    let live = true
    storyRequest<RunCost[]>('/costs')
      .then((result) => {
        if (live) setRuns(result)
      })
      .catch((e) => {
        if (live) setError(e.message)
      })
    return () => {
      live = false
    }
  }, [])
  const a = runs?.find((r) => r.key === first) ?? runs?.[0]
  const others = runs?.filter((r) => r.key !== a?.key) ?? []
  const comparable = a
    ? others.filter(
        (r) => r.chapter === a.chapter && configKey(r) !== configKey(a),
      )
    : []
  const b =
    others.find((r) => r.key === second) ??
    comparable.find((r) => r.versions === a?.versions) ??
    comparable[0] ??
    others[0]
  const columns = a ? (b ? [a, b] : [a]) : []
  const base = b && spent(b.charges),
    measured = a && spent(a.charges)
  return (
    <section className="wf-costs" id="couts">
      <h2>Coûts mesurés par modèle</h2>
      <p>
        Montants facturés par OpenRouter pour les chapitres terminés,
        corrections comprises.
      </p>
      {error && <p role="alert">{error}</p>}
      {!runs && !error && <p role="status">Chargement des générations…</p>}
      {runs?.length === 0 && (
        <p>Les coûts apparaîtront après le premier chapitre.</p>
      )}
      {a && runs && (
        <>
          <div className="wf-cost-selects">
            <RunSelect
              label="Génération"
              runs={runs}
              value={a.key}
              onChange={(v) => {
                setFirst(v)
                setSecond('')
              }}
            />
            {b && (
              <RunSelect
                label="Comparer avec"
                runs={others}
                value={b.key}
                onChange={setSecond}
              />
            )}
          </div>
          <div className="wf-cost-table">
            <table aria-label="Coûts des générations par rôle et modèle">
              <thead>
                <tr>
                  <th scope="col">Étape</th>
                  {columns.map((r) => (
                    <th scope="col" key={r.key}>
                      {r.title}
                      <small>
                        {r.versions} version{r.versions > 1 ? 's' : ''} ·{' '}
                        {r.score}/100
                      </small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(Object.keys(costRoles) as Role[]).map((role) => (
                  <tr key={role}>
                    <th scope="row">{costRoles[role]}</th>
                    {columns.map((r) => (
                      <RunColumn key={r.key} run={r} role={role} />
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  {columns.map((r) => (
                    <td key={r.key}>
                      <strong>{amount(r.charges)}</strong>
                      <small>
                        {r.charges.length} appels
                        {spent(r.charges).missing === 0 &&
                          ' · ≈ ' +
                            euros.format(spent(r.charges).usd * r.eurPerUsd)}
                      </small>
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
          {measured &&
            base &&
            !measured.missing &&
            !base.missing &&
            base.usd > 0 && (
              <p className="wf-cost-delta">
                Écart entre les deux générations :{' '}
                <strong>
                  {new Intl.NumberFormat('fr-FR', {
                    style: 'percent',
                    maximumFractionDigits: 1,
                    signDisplay: 'exceptZero',
                  }).format(measured.usd / base.usd - 1)}
                </strong>
                .
              </p>
            )}
        </>
      )}
    </section>
  )
}
