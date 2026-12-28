import { Component } from 'react';

export default class TrendChart extends Component {
  state = { i: -1 };
  renderVals() {
    const p = this.props,
      kind = p.kind ?? 'bars',
      unit = p.unit ?? '';
    const data =
      p.data ??
      [
        ['Jul', 160, 136],
        ['Aug', 151, 123],
        ['Sep', 199, 133],
        ['Oct', 219, 129],
        ['Nov', 242, 125],
        ['Dec', 232, 109],
      ].map((r) => ({ label: r[0], a: r[1], b: r[2] }));
    const names = p.names ?? ['Straight through', 'Reviewed by a person'];
    const tot = data.map((d) => d.a + (d.b || 0)),
      max = Math.max(1, ...tot);
    const step =
      [1, 2, 4, 5, 10, 20, 25, 50, 100, 150, 200, 500].find((s) => s * 4 >= max) || Math.ceil(max / 4);
    const n = Math.ceil(max / step),
      top = n * step,
      i = this.state.i,
      N = data.length;
    const f = (v) =>
      unit === '%' || unit === 'min'
        ? v.toFixed(1) + (unit === '%' ? '%' : ' min')
        : v.toLocaleString('en-IE');
    const y = (v) => 100 - (v / top) * 100,
      x = (k) => ((k + 0.5) / N) * 100;
    const path = data.map((d, k) => (k ? 'L' : 'M') + x(k).toFixed(2) + ' ' + y(d.a).toFixed(2)).join(' ');
    const d = data[i];
    return {
      h: p.height ?? 200,
      isBar: kind === 'bars',
      isLine: kind === 'line',
      summary: p.summary ?? 'Monthly values: ' + data.map((r, k) => r.label + ' ' + f(tot[k])).join(', '),
      grid: Array.from({ length: n + 1 }, (_, k) => ({
        top: (k / n) * 100,
        label: String(top - k * step) + (unit === '%' ? '%' : ''),
        line: k === n ? '#C3CADB' : '#EBEEF4',
      })),
      path,
      area: N ? path + ' L' + x(N - 1) + ' 100 L' + x(0) + ' 100 Z' : '',
      cols: data.map((r, k) => ({
        ...r,
        label: p.compact && N > 6 && k % 2 === 0 ? '' : r.label,
        ht: (tot[k] / top) * 100,
        y: y(r.a),
        dot: k === i || k === N - 1 ? 1 : 0,
        bg: k === i ? 'rgba(74,79,216,.06)' : 'transparent',
        lab: k === i ? '#0F1A38' : '#5A6582',
        enter: () => this.setState({ i: k }),
      })),
      leave: () => this.setState({ i: -1 }),
      tip: d
        ? {
            on: true,
            x: x(i),
            shift: i < N / 3 ? '0' : i > (N * 2) / 3 ? '-100%' : '-50%',
            title: d.label + ' 2026' + (kind === 'bars' ? ' · ' + f(tot[i]) : ''),
            l1: names[0] + ': ' + f(d.a),
            l2: kind === 'bars' ? names[1] + ': ' + f(d.b) : '',
          }
        : { on: false },
    };
  }
  render() {
    const vm = this.renderVals();
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          paddingTop: '8px',
          fontFamily: 'Geist, system-ui, sans-serif',
          fontSize: '12px',
          color: '#5A6582',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <div role="img" aria-label={vm.summary} style={{ display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative', width: '34px', height: `${vm.h}px`, flex: 'none' }}>
            {vm.grid.map((g, idx) => (
              <span
                key={g.id ?? idx}
                style={{ position: 'absolute', right: 0, top: `${g.top}%`, transform: 'translateY(-50%)' }}
              >
                {g.label}
              </span>
            ))}
          </div>
          <div
            style={{ position: 'relative', flex: 1, minWidth: 0, height: `${vm.h}px` }}
            onMouseLeave={vm.leave}
          >
            {vm.grid.map((g, idx) => (
              <div
                key={g.id ?? idx}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${g.top}%`,
                  borderTop: `1px solid ${g.line}`,
                }}
              />
            ))}
            {vm.isLine && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
              >
                <path d={vm.area} fill="#4A4FD8" fillOpacity="0.07" />
                <path
                  d={vm.path}
                  fill="none"
                  stroke="#4A4FD8"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
            <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
              {vm.cols.map((c, idx) => (
                <div
                  key={c.id ?? idx}
                  onPointerEnter={c.enter}
                  style={{
                    position: 'relative',
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-end',
                    background: c.bg,
                  }}
                >
                  {vm.isBar && (
                    <div
                      className="tc-bar"
                      style={{
                        width: '56%',
                        maxWidth: '30px',
                        height: `${c.ht}%`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        transformOrigin: 'bottom',
                        animation: 'tc-grow .5s cubic-bezier(.2,.7,.2,1) both',
                      }}
                    >
                      <div
                        style={{ flex: `${c.b} 1 0`, background: '#B4B8F2', borderRadius: '3px 3px 0 0' }}
                      />
                      <div style={{ flex: `${c.a} 1 0`, background: '#1D2C5E' }} />
                    </div>
                  )}
                  {vm.isLine && (
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: `${c.y}%`,
                        width: '9px',
                        height: '9px',
                        boxSizing: 'border-box',
                        margin: '-4.5px 0 0 -4.5px',
                        borderRadius: '50%',
                        border: '2px solid #4A4FD8',
                        background: '#fff',
                        opacity: c.dot,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            {vm.tip.on && (
              <div
                style={{
                  position: 'absolute',
                  left: `${vm.tip.x}%`,
                  top: 0,
                  transform: `translateX(${vm.tip.shift})`,
                  minWidth: '132px',
                  padding: '9px 11px',
                  borderRadius: '8px',
                  background: '#0F1A38',
                  color: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                  zIndex: 2,
                  boxShadow: '0 8px 24px rgba(10,17,40,.18)',
                }}
              >
                <span style={{ fontWeight: 600 }}>{vm.tip.title}</span>
                <span>{vm.tip.l1}</span>
                {vm.tip.l2 && <span style={{ color: '#C5CBF7' }}>{vm.tip.l2}</span>}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', paddingLeft: '44px' }}>
          {vm.cols.map((c, idx) => (
            <span
              key={c.id ?? idx}
              style={{ flex: 1, minWidth: 0, textAlign: 'center', whiteSpace: 'nowrap', color: c.lab }}
            >
              {c.label}
            </span>
          ))}
        </div>
      </div>
    );
  }
}
