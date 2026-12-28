import { Component } from 'react';

export default class ConfidenceMeter extends Component {
  renderVals() {
    const v = Number(this.props.value ?? 97),
      ok = this.props.confirmed ?? false;
    const on = ok ? 5 : v >= 97 ? 5 : v >= 90 ? 4 : v >= 80 ? 3 : v >= 60 ? 2 : v > 0 ? 1 : 0;
    const c = ok ? '#0B6353' : v >= 90 ? '#4A4FD8' : v >= 80 ? '#6B70A8' : '#B06A00';
    const label = ok ? 'Confirmed' : v > 0 ? v + '%' : 'Missing';
    return {
      label,
      aria: ok
        ? 'Confirmed by a person'
        : v > 0
          ? 'Simulated AI confidence ' + v + ' percent'
          : 'Not found on the document',
      fg: ok ? '#0B6353' : v >= 80 ? '#3D4867' : '#855000',
      ticks: [0, 1, 2, 3, 4].map((i) => ({ c: i < on ? c : '#D9DEEA' })),
    };
  }
  render() {
    const vm = this.renderVals();
    return (
      <span
        role="img"
        aria-label={vm.aria}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '7px',
          height: '20px',
          fontFamily: 'Geist, system-ui, sans-serif',
          fontSize: '12.5px',
          fontWeight: 500,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
          color: vm.fg,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px' }}>
          {vm.ticks.map((t, idx) => (
            <span
              key={t.id ?? idx}
              style={{ width: '3px', height: '11px', borderRadius: '1px', background: t.c }}
            />
          ))}
        </span>
        {vm.label}
      </span>
    );
  }
}
