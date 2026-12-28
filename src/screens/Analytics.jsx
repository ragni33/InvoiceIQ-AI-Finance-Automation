import TrendChart from '../components/TrendChart.jsx';

export default function Analytics({ vm, small }) {
  return (
    <section className="scr" aria-label="Analytics">
      <div className="hd">
        <h1>Analytics</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
          <span className="est">Demonstration data</span>
          <div className="segs">
            {vm.ranges.map((r, idx) => (
              <button key={r.id ?? idx} type="button" className={r.cls} aria-pressed={r.on} onClick={r.pick}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div
        className="card pad"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '18px 48px',
          background: '#0F1A38',
          borderColor: '#0F1A38',
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ color: '#C3CBE2' }}>Estimated operational savings</span>
          <span
            className="num"
            style={{ fontSize: '36px', lineHeight: 1.15, fontWeight: 600, letterSpacing: '-.02em' }}
          >
            {vm.save}
          </span>
          <span className="num" style={{ color: '#C3CBE2' }}>
            {vm.hrs} hours of manual entry avoided
          </span>
        </div>
        <div
          style={{
            flex: '1 1 280px',
            maxWidth: '480px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '4px',
          }}
        >
          <p className="num" style={{ color: '#C3CBE2', textWrap: 'pretty' }}>
            How this is estimated: {vm.how}
          </p>
          <button
            type="button"
            className="lk"
            style={{ color: '#C9CCFA', textDecoration: 'underline', textUnderlineOffset: '3px' }}
            onClick={vm.change}
          >
            <span style={{ color: '#C9CCFA' }}>Change the assumptions</span>
          </button>
        </div>
      </div>
      <div className="g2">
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="hd">
            <div>
              <h2 className="ct2">Monthly invoice volume</h2>
              <div className="sub sm num">
                {vm.vol} invoices, {vm.volN}
              </div>
            </div>
            <div className="sub sm" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#1D2C5E' }} />
                Straight through
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#B4B8F2' }} />
                Reviewed by a person
              </span>
            </div>
          </div>
          <TrendChart kind="bars" compact={small} data={vm.bars} height={220} />
        </div>
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h2 className="ct2">Processing efficiency</h2>
            <div className="sub sm">Invoices that needed no manual change</div>
          </div>
          <div>
            <div
              className="num"
              style={{ fontSize: '36px', lineHeight: 1.15, fontWeight: 600, letterSpacing: '-.02em' }}
            >
              {vm.auto}
            </div>
            <div className="sub num">{vm.autoN}</div>
          </div>
          <div aria-hidden="true" style={{ height: '10px', borderRadius: '3px', background: '#E2E4FA' }}>
            <div
              style={{ width: vm.auto, height: '100%', borderRadius: '3px 0 0 3px', background: '#1D2C5E' }}
            />
          </div>
          <p className="sub sm" style={{ textWrap: 'pretty' }}>
            A person still approves every invoice, including those that went straight through.
          </p>
        </div>
      </div>
      <div className="g2e">
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="hd">
            <div>
              <h2 className="ct2">Average review time</h2>
              <div className="sub sm num">{vm.minN}</div>
            </div>
            <span className="num" style={{ fontSize: '22px', fontWeight: 600 }}>
              {vm.min}
            </span>
          </div>
          <TrendChart kind="line" compact={small} unit="min" data={vm.time} names={vm.n1} height={170} />
        </div>
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="hd">
            <div>
              <h2 className="ct2">Discrepancy rate</h2>
              <div className="sub sm num">{vm.discN}</div>
            </div>
            <span className="num" style={{ fontSize: '22px', fontWeight: 600 }}>
              {vm.disc}
            </span>
          </div>
          <TrendChart kind="line" compact={small} unit="%" data={vm.rate} names={vm.n2} height={170} />
        </div>
      </div>
      <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h2 className="ct2">Discrepancies by type</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {vm.types.map((t, idx) => (
            <div
              key={t.id ?? idx}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(110px,170px) minmax(0,1fr) 32px',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <span>{t.t}</span>
              <div style={{ height: '14px' }}>
                <div
                  style={{
                    width: `${t.w}%`,
                    height: '100%',
                    borderRadius: '0 3px 3px 0',
                    background: '#4A4FD8',
                  }}
                />
              </div>
              <span className="num md5" style={{ textAlign: 'right' }}>
                {t.c}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
