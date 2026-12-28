import StatusBadge from '../components/StatusBadge.jsx';
import ConfidenceMeter from '../components/ConfidenceMeter.jsx';
import StateMessage from '../components/StateMessage.jsx';

export default function Invoices({ vm }) {
  return (
    <section className="scr" aria-label="All invoices">
      <div className="hd">
        <h1>All Invoices</h1>
        <span className="sub num">{vm.sum} in this view</span>
      </div>
      <div className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            padding: '14px 18px',
            borderBottom: '1px solid #E9ECF3',
          }}
        >
          <input
            className="inp"
            type="search"
            aria-label="Filter invoices"
            placeholder="Supplier, invoice number, PO or amount"
            value={vm.text}
            onChange={vm.onText}
            style={{ flex: '1 1 260px', maxWidth: '360px' }}
          />
          <select
            className="inp"
            aria-label="Supplier"
            value={vm.sup}
            onChange={vm.onSup}
            style={{ flex: '0 1 240px' }}
          >
            <option value="all">All suppliers</option>
            <option value="atel">Atelier Vauclair</option>
            <option value="bren">Brennero Componenti</option>
            <option value="kale">Kaleva Pilvi</option>
            <option value="kest">Kestrel &amp; Vane</option>
            <option value="lusi">Lusitânia Embalagens</option>
            <option value="meri">Meridiaan Consulting</option>
            <option value="nord">Nordhafen Logistik</option>
            <option value="solm">Solmar Energía</option>
            <option value="stei">Steinbach Präzision</option>
            <option value="vand">Van der Linde Papier</option>
          </select>
        </div>
        <div className="tabs" style={{ padding: '10px 14px', borderBottom: '1px solid #E9ECF3' }}>
          {vm.tabs.map((t, idx) => (
            <button key={t.id ?? idx} type="button" className={t.cls} aria-pressed={t.on} onClick={t.pick}>
              {t.label}
              <span className="num" style={{ fontWeight: 400 }}>
                {t.c}
              </span>
            </button>
          ))}
        </div>
        {vm.has && (
          <>
            <div className="scx wide">
              <table className="t hov num">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '17%' }}>
                      <button type="button" className="th" onClick={vm.so.n.go}>
                        Invoice {vm.so.n.a}
                      </button>
                    </th>
                    <th scope="col" style={{ width: '23%' }}>
                      <button type="button" className="th" onClick={vm.so.supplier.go}>
                        Supplier {vm.so.supplier.a}
                      </button>
                    </th>
                    <th scope="col" style={{ width: '11%' }}>
                      <button type="button" className="th" onClick={vm.so.date.go}>
                        Date {vm.so.date.a}
                      </button>
                    </th>
                    <th scope="col" style={{ width: '12%' }}>
                      <button type="button" className="th" onClick={vm.so.due.go}>
                        Due {vm.so.due.a}
                      </button>
                    </th>
                    <th scope="col" className="r" style={{ width: '11%' }}>
                      <button type="button" className="th" onClick={vm.so.total.go}>
                        Amount {vm.so.total.a}
                      </button>
                    </th>
                    <th scope="col" style={{ width: '9%' }}>
                      Confidence
                    </th>
                    <th scope="col" style={{ width: '11%' }}>
                      Status
                    </th>
                    <th scope="col" style={{ width: '6%' }}>
                      <br />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {vm.rows.map((v, idx) => (
                    <tr key={v.id ?? idx} onClick={v.open}>
                      <td>
                        <button type="button" className="lk" style={{ padding: 0 }} onClick={v.open}>
                          {v.id}
                        </button>
                        <div className="sub sm nw">{v.number}</div>
                      </td>
                      <td>
                        <div className="md5">{v.supplier}</div>
                        <div className="sub sm">{v.place}</div>
                      </td>
                      <td className="nw">{v.date}</td>
                      <td className="nw">
                        {v.due}
                        <div className="sm" style={{ color: v.dueC }}>
                          {v.dueNote}
                        </div>
                      </td>
                      <td className="r nw md5">{v.total}</td>
                      <td>
                        <ConfidenceMeter value={v.conf} />
                      </td>
                      <td>
                        <StatusBadge status={v.status} />
                      </td>
                      <td className="r">
                        <button
                          type="button"
                          className="btn"
                          style={{ minHeight: '32px', padding: '0 10px' }}
                          onClick={v.peek}
                        >
                          Preview
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="cards">
              {vm.rows.map((v, idx) => (
                <button
                  key={v.id ?? idx}
                  type="button"
                  className="lrow"
                  style={{ padding: '14px 16px', gap: '5px 12px' }}
                  onClick={v.open}
                >
                  <span className="md5 ell">{v.supplier}</span>
                  <span className="num md5" style={{ textAlign: 'right' }}>
                    {v.total}
                  </span>
                  <span className="sub sm">
                    {v.id}, {v.dueM}
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <StatusBadge status={v.status} />
                  </span>
                </button>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '12px 22px',
                borderTop: '1px solid #E9ECF3',
              }}
            >
              <span className="sub sm num">{vm.info}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn" disabled={vm.noPrev} onClick={vm.prev}>
                  Previous
                </button>
                <button type="button" className="btn" disabled={vm.noNext} onClick={vm.next}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
        {vm.none && <StateMessage title={vm.et} body={vm.eb} action={vm.ea} onAction={vm.clear} />}
      </div>
    </section>
  );
}
