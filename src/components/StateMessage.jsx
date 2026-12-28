import { Component } from 'react';

export default class StateMessage extends Component {
  renderVals() {
    const k = this.props.kind ?? 'empty',
      p = this.props;
    const D = {
      empty: ['No invoices match', 'Try a different supplier or clear the filters.', 'Clear filters'],
      error: ['Invoices could not be loaded', 'The connection timed out. Nothing was changed.', 'Try again'],
      done: ['Nothing left to review', 'Every flagged issue has a decision.', ''],
    }[k];
    const action = p.action ?? D[2];
    return {
      title: p.title ?? D[0],
      body: p.body ?? D[1],
      action,
      hasAction: !!action,
      act: p.onAction ?? (() => {}),
      tone: k === 'error' ? '#B3372B' : k === 'done' ? '#0B6353' : '#4A4FD8',
      glyph:
        k === 'error'
          ? 'M28 24v9M28 38.5v.2'
          : k === 'done'
            ? 'M21.5 31.5l4.5 4.5 9-10'
            : 'M21 27h14M21 33h14M21 39h7',
    };
  }
  render() {
    const vm = this.renderVals();
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          minHeight: '260px',
          boxSizing: 'border-box',
          padding: '40px 24px',
          textAlign: 'center',
          fontFamily: 'Geist, system-ui, sans-serif',
          color: '#0F1A38',
        }}
      >
        <svg
          aria-hidden="true"
          width="56"
          height="56"
          viewBox="0 0 56 56"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 7h19l9 9v33H14z" fill="#fff" stroke="#B9C1D6" />
          <path d="M33 7v9h9" stroke="#B9C1D6" />
          <path d={vm.glyph} stroke={vm.tone} strokeWidth="2.2" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxWidth: '400px' }}>
          <div style={{ fontSize: '16px', fontWeight: 600 }}>{vm.title}</div>
          <div style={{ fontSize: '14px', lineHeight: 1.5, color: '#4A5675', textWrap: 'pretty' }}>
            {vm.body}
          </div>
        </div>
        {vm.hasAction && (
          <button
            type="button"
            onClick={vm.act}
            style={{
              minHeight: '40px',
              padding: '0 16px',
              border: '1px solid #CDD4E3',
              borderRadius: '8px',
              background: '#fff',
              color: '#0F1A38',
              font: '500 14px Geist, system-ui, sans-serif',
              cursor: 'pointer',
            }}
          >
            {vm.action}
          </button>
        )}
      </div>
    );
  }
}
