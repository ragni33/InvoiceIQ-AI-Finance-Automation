import { Component } from 'react';

export default class StatusBadge extends Component {
  renderVals() {
    const M = {
      review: ['Needs review', '#3A3FB8', '#EEEFFC', 0, 0],
      flagged: ['Flagged', '#A32A1F', '#FCEDEA', 1, 1],
      pending: ['Pending approval', '#24345F', '#E9EDF6', 0, 0],
      second: ['Second approval', '#24345F', '#E9EDF6', 1, 0],
      correction: ['Correction requested', '#855000', '#FDF2DC', 0, 1],
      approved: ['Approved', '#0B6353', '#E3F3EF', 1, 0],
      paid: ['Paid', '#4A5675', '#EFF1F6', 1, 0],
      rejected: ['Rejected', '#4A5675', '#EFF1F6', 0, 1],
      high: ['High risk', '#A32A1F', '#FCEDEA', 1, 1],
      medium: ['Medium risk', '#855000', '#FDF2DC', 1, 0],
      low: ['Low risk', '#4A5675', '#EFF1F6', 0, 0],
      resolved: ['Resolved', '#0B6353', '#E3F3EF', 1, 0],
    };
    const m = M[this.props.status ?? 'pending'] || M.pending;
    return { label: m[0], fg: m[1], bg: m[2], dot: m[3] ? m[1] : 'transparent', rad: m[4] ? '1.5px' : '50%' };
  }
  render() {
    const vm = this.renderVals();
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          height: '24px',
          padding: '0 9px 0 8px',
          borderRadius: '6px',
          fontFamily: 'Geist, system-ui, sans-serif',
          fontSize: '12.5px',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          color: vm.fg,
          background: vm.bg,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: '7px',
            height: '7px',
            boxSizing: 'border-box',
            borderRadius: vm.rad,
            border: `1.5px solid ${vm.fg}`,
            background: vm.dot,
          }}
        />
        {vm.label}
      </span>
    );
  }
}
