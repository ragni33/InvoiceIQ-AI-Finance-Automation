import { Component } from 'react';
import { TODAY, num, eur, eur0, MON, dfmt, dshort, addDays, inDays, daysTo } from './lib/format.js';
import { ME, SUP, S, RAW, FKEYS, FLAB, mkInv, ISSUES, TYPES, HIST, SAMPLES, STAGES } from './data/demo.js';
import { ICON, NAV } from './lib/nav.js';
import { mathChecks, setTolerance } from './lib/validation.js';
import { api } from './services/api.js';
import StateMessage from './components/StateMessage.jsx';
import InvoiceDocument from './components/InvoiceDocument.jsx';
import Overview from './screens/Overview.jsx';
import Upload from './screens/Upload.jsx';
import Invoices from './screens/Invoices.jsx';
import InvoiceDetail from './screens/InvoiceDetail.jsx';
import Validation from './screens/Validation.jsx';
import Approvals from './screens/Approvals.jsx';
import Suppliers from './screens/Suppliers.jsx';
import Analytics from './screens/Analytics.jsx';
import Settings from './screens/Settings.jsx';

export default class App extends Component {
  constructor(props) {
    super(props);
    const scr = (props && props.screen) || 'overview';
    this.root = { current: null };
    this.setRoot = (el) => {
      this.root.current = el;
      if (el && !this.ro && typeof ResizeObserver !== 'undefined') {
        this.ro = new ResizeObserver(() => this.measure());
        this.ro.observe(el);
        this.measure();
      }
    };
    this.setMain = (el) => {
      this.main = el;
    };
    this.setDlg = (el) => {
      if (el && el !== this.dlg) {
        this.dlg = el;
        setTimeout(() => {
          const t = el.querySelector('[data-first]') || el;
          t.focus && t.focus();
        }, 30);
      } else if (!el) this.dlg = null;
    };
    this.state = {
      screen: scr,
      w: 1440,
      navOpen: false,
      loading: false,
      error: false,
      demo: 'normal',
      inv: RAW.map(mkInv),
      issues: ISSUES(),
      extra: 0,
      toasts: [],
      modal: null,
      mText: '',
      mErr: '',
      mBusy: false,
      mTick: false,
      preview: null,
      q: '',
      qOpen: false,
      fText: '',
      fStatus: 'all',
      fSup: 'all',
      sort: 'n',
      dir: -1,
      page: 0,
      detail: (props && props.invoice) || 'INV-1046',
      from: 'invoices',
      focus: '',
      fs: 10.5,
      docTab: 'data',
      busy: false,
      dErr: '',
      vType: 'all',
      vOpen: true,
      vSel: 'v1',
      vShow: false,
      aTab: 'pending',
      aSel: 'INV-1038',
      aShow: false,
      comment: '',
      sSel: 'bren',
      sShow: false,
      sText: '',
      sTab: 'history',
      range: 12,
      oRange: 12,
      ups: [],
      upSel: null,
      over: false,
      upErr: '',
      set: {
        threshold: '10000',
        second: true,
        dup: true,
        totals: true,
        tax: true,
        bank: true,
        tol: '0.05',
        base: '14',
        rate: '42',
      },
    };
    this.uid = 0;
    this.next = 1052;
  }
  componentDidMount() {
    this.dead = false;
    window.addEventListener('keydown', this.onKey);
  }
  onKey = (e) => {
    if (e.key === 'Escape') this.setState({ modal: null, preview: null, navOpen: false, qOpen: false });
  };
  sampleFiles() {
    return SAMPLES.map((x) => ({ name: x[0], size: x[1], tpl: x[2], fail: !x[2] }));
  }
  measure() {
    const el = this.root.current;
    if (el) {
      const w = Math.round(el.clientWidth);
      if (w && w !== this.state.w) this.setState({ w });
    }
  }
  componentWillUnmount() {
    window.removeEventListener('keydown', this.onKey);
    this.ro?.disconnect();
    this.ro = null;
    clearInterval(this.timer);
    this.dead = true;
  }
  set(o) {
    if (!this.dead) this.setState(o);
  }
  go(screen, more) {
    this.set({ screen, navOpen: false, qOpen: false, loading: true, focus: '', dErr: '', ...(more || {}) });
    if (this.main) this.main.scrollTop = 0;
    clearTimeout(this.lt);
    this.lt = setTimeout(() => this.set({ loading: false }), 320);
  }
  open(id, from) {
    this.go('detail', { detail: id, from: from || this.state.screen, docTab: 'data', preview: null });
  }
  toast(msg, kind, undo) {
    const id = ++this.uid;
    this.setState((s) => ({ toasts: [...s.toasts.slice(-2), { id, msg, kind: kind || 'ok', undo }] }));
    setTimeout(() => this.drop(id), undo ? 8000 : 5000);
  }
  drop(id) {
    if (!this.dead) this.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  }
  snap() {
    const { inv, issues } = this.state;
    return () => {
      this.setState({ inv, issues });
      this.toast('Undone');
    };
  }
  now() {
    return dshort(TODAY) + ', ' + new Date().toTimeString().slice(0, 5);
  }
  patch(id, fn) {
    this.setState((s) => ({ inv: s.inv.map((v) => (v.id === id ? fn(v) : v)) }));
  }
  logged(v, what, who) {
    return { ...v, log: [...v.log, [this.now(), who || ME, what]] };
  }
  get limit() {
    return num(this.state.set.threshold);
  }
  two(v) {
    return this.state.set.second && num(v.f.total) > this.limit;
  }

  /* ----- decisions ----- */
  ask(kind, ctx) {
    this.setState({ modal: { kind, ...ctx }, mText: '', mErr: '', mTick: false, mBusy: false });
  }
  async confirm() {
    const m = this.state.modal,
      t = this.state.mText.trim();
    if (m.need && t.length < 4)
      return this.setState({ mErr: 'Add a short reason so the decision can be traced later.' });
    if (m.tick && !this.state.mTick)
      return this.setState({ mErr: 'Tick the box to confirm you checked the invoice.' });
    this.setState({ mBusy: true, mErr: '' });
    await api.decide(m.id, m.kind);
    if (this.dead) return;
    const undo = this.snap(),
      v = this.state.inv.find((x) => x.id === m.id);
    const res = m.issue
      ? this.state.issues.map((i) => (i.id === m.issue ? { ...i, open: false, how: m.done, note: t } : i))
      : this.state.issues;
    let status = v.status,
      msg = '',
      line = '';
    if (m.kind === 'approve') {
      if (this.two(v)) {
        status = 'second';
        line = 'First approval given';
        msg = v.id + ' approved. It now waits for Tomasz Reinholt.';
      } else {
        status = 'approved';
        line = 'Approved';
        msg = v.id + ' approved. Treasury can release the payment.';
      }
    }
    if (m.kind === 'reject') {
      status = 'rejected';
      line = 'Rejected: ' + t;
      msg = v.id + ' rejected';
    }
    if (m.kind === 'correction') {
      status = 'correction';
      line = 'Requested correction: ' + t;
      msg = 'Correction request recorded for ' + v.id;
    }
    if (m.kind === 'apply' || m.kind === 'dismiss') {
      const left = res.some((i) => i.inv === m.id && i.open);
      status = left ? v.status : 'pending';
      line = m.done + (t ? ': ' + t : '');
      msg = left ? 'Issue resolved' : 'Issue resolved. ' + v.id + ' moved to approval.';
    }
    if (m.kind === 'approve' && t) line += ': ' + t;
    const closing = ['reject', 'correction'].includes(m.kind)
      ? res.map((i) =>
          i.inv === m.id && i.open
            ? { ...i, open: false, how: m.kind === 'reject' ? 'Invoice rejected' : 'Correction requested' }
            : i,
        )
      : res;
    this.setState((s) => ({
      issues: closing,
      inv: s.inv.map((x) =>
        x.id === m.id
          ? this.logged(
              {
                ...x,
                status,
                f: { ...x.f, ...(m.patch || {}) },
                ok: { ...x.ok, ...Object.fromEntries(Object.keys(m.patch || {}).map((k) => [k, true])) },
              },
              line,
            )
          : x,
      ),
      modal: null,
      mBusy: false,
    }));
    if (m.issue) {
      const nx = closing.find((i) => i.open);
      this.setState({ vSel: nx ? nx.id : m.issue, vShow: false });
    }
    if (this.state.screen === 'approvals' && !m.issue) {
      const nx = this.state.inv
        .filter((x) => x.status === 'pending' && x.id !== m.id)
        .sort((a, b) => (a.f.due < b.f.due ? -1 : 1))[0];
      this.setState({ aSel: nx ? nx.id : null, aShow: false });
    }
    this.toast(msg, 'ok', undo);
  }
  askIssue(i, which) {
    const alt = which === 'alt',
      act = alt ? i.altAct || 'dismiss' : i.act,
      label = alt ? i.alt : i.al;
    const need = act === 'reject' || act === 'correction' || (alt && act === 'dismiss');
    this.ask(act, {
      id: i.inv,
      issue: i.id,
      title: label,
      need,
      patch: act === 'apply' ? i.patch : null,
      done: label,
      go: label,
    });
    if (!alt && need)
      this.setState({
        mText: {
          reject:
            i.type === 'Duplicate'
              ? 'Duplicate of INV-1039'
              : 'Bank details do not match the supplier record',
          correction:
            i.type === 'Total'
              ? 'Subtotal does not match the line items. Please reissue.'
              : i.type === 'Missing'
                ? 'Please reissue with the missing details.'
                : 'VAT is not correct on this invoice. Please reissue.',
        }[act],
      });
  }
  async sendOn(v) {
    const miss = ['supplier', 'vatId', 'number', 'date', 'due', 'total', 'iban'].filter(
      (k) => String(v.f[k]).trim() === '',
    );
    if (miss.length)
      return this.setState({
        dErr: 'Fill in ' + miss.map((k) => FLAB[k].toLowerCase()).join(' and ') + ' first.',
        docTab: 'data',
      });
    this.setState({ busy: true, dErr: '' });
    const b = this.state.set,
      bad = (await api.validate(v)).filter((c) => (c.k.includes('VAT matches') ? b.tax : b.totals));
    if (b.bank && v.f.iban !== S[v.sid].iban)
      bad.push({ k: 'IBAN matches the supplier record', d: S[v.sid].iban + ' vs ' + v.f.iban });
    const twin =
      b.dup &&
      this.state.inv.find(
        (x) =>
          x.id !== v.id &&
          x.sid === v.sid &&
          x.status !== 'rejected' &&
          (x.f.number === v.f.number || (v.f.po && x.f.po === v.f.po && num(x.f.total) === num(v.f.total))),
      );
    if (twin) bad.push({ k: 'No matching invoice on file', d: 'None vs ' + twin.id });
    if (this.dead) return;
    if (bad.length) {
      const id = 'x' + ++this.uid;
      this.setState((s) => ({
        busy: false,
        issues: [
          {
            id,
            inv: v.id,
            type: bad[0].k.includes('VAT matches')
              ? 'Tax'
              : bad[0].k.includes('IBAN')
                ? 'Supplier'
                : bad[0].k.includes('on file')
                  ? 'Duplicate'
                  : 'Total',
            risk: 'high',
            open: true,
            title: bad[0].k + ': check failed',
            why: 'The confirmed data no longer adds up. Compare it with the original document.',
            ev: bad.map((b) => [b.k, b.d.split(' vs ')[1], b.d.split(' vs ')[0]]),
            rec: 'Correct the extracted data if it was misread, or ask the supplier for a new invoice.',
            act: 'correction',
            al: 'Request correction',
            alt: 'Accept as issued',
          },
          ...s.issues.filter((i) => !(i.inv === v.id && i.open)),
        ],
        inv: s.inv.map((x) =>
          x.id === v.id
            ? this.logged(
                { ...x, status: 'flagged' },
                'Flagged during validation',
                'InvoiceIQ (simulated AI)',
              )
            : x,
        ),
        vSel: id,
      }));
      return this.toast('Validation found a problem with ' + v.id, 'err');
    }
    const undo = this.snap();
    this.patch(v.id, (x) =>
      this.logged({ ...x, status: 'pending' }, 'Confirmed extracted data and sent for approval'),
    );
    this.setState({ busy: false, aSel: v.id });
    this.toast(v.id + ' passed validation and is waiting for approval', 'ok', undo);
  }

  /* ----- upload queue ----- */
  addFiles(list) {
    const files = Array.from(list || []),
      good = [],
      bad = [];
    files.forEach((f) => (/\.(pdf|png|jpe?g)$/i.test(f.name) && f.size <= 20 * 1048576 ? good : bad).push(f));
    this.setState({
      over: false,
      upErr: bad.length
        ? bad.map((f) => f.name).join(', ') + ' could not be added. Use PDF, PNG or JPG up to 20 MB.'
        : '',
    });
    if (good.length)
      this.queue(
        good.map((f) => ({
          name: f.name,
          size: f.size / 1048576,
          own: true,
          url: /\.pdf$/i.test(f.name) ? '' : URL.createObjectURL(f),
        })),
      );
  }
  queue(items) {
    const add = items.map((x) => ({ id: 'u' + ++this.uid, stage: 0, pct: 0, ...x }));
    this.setState((s) => ({ ups: [...add, ...s.ups], upSel: add[0].id }));
    if (!this.timer) this.timer = setInterval(() => this.tick(), 160);
  }
  tick() {
    const s = this.state;
    let born = [];
    const ups = s.ups.map((u) => {
      if (u.stage >= 4 || u.err) return u;
      const pct =
        u.pct +
        (u.stage === 0 ? 14 + ((u.id.length * 7 + this.uid) % 9) : 9 + (Number(u.id.slice(1)) % 4) * 2);
      if (pct < 100) return { ...u, pct };
      if (u.stage === 1 && u.fail)
        return { ...u, pct: 100, err: 'The photo is too blurred to read. Retake it or try again.' };
      if (u.stage < 3) return { ...u, stage: u.stage + 1, pct: 0 };
      const n = this.next++,
        t = u.tpl || [
          'nord',
          'NL-2026-0' + (4480 + n - 1052),
          'PO-77' + (52 + (n % 40)),
          [
            ['Stückgutfracht Hamburg – Köln', 3, 366],
            ['Palettentausch', 12, 9.5],
          ],
          { conf: { po: 72, due: 86 } },
        ];
      const inv = mkInv([n, t[0], t[1], '2026-12-27', 'review', t[2], t[3], t[4]]);
      inv.file = u.name;
      inv.log = [
        [this.now(), ME, 'Uploaded ' + u.name],
        [this.now(), 'InvoiceIQ (simulated AI)', 'Extracted 13 of 13 fields'],
      ];
      born.push(inv);
      return { ...u, stage: 4, pct: 100, inv: inv.id };
    });
    this.set({ ups, inv: [...born.reverse(), ...s.inv], extra: s.extra + born.length });
    born.forEach((b) => this.toast(b.id + ' extracted and ready for review'));
    if (!ups.some((u) => u.stage < 4 && !u.err)) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /* ----- demonstration states ----- */
  async demo(mode) {
    if (mode === 'empty') {
      this.setState({ inv: [], issues: [], ups: [], demo: 'empty', aSel: null });
      this.go('overview');
      return;
    }
    this.setState({ loading: true, screen: 'overview', error: false });
    clearTimeout(this.lt);
    try {
      const inv = await api.load(mode === 'error');
      this.set({
        inv,
        issues: ISSUES(),
        ups: [],
        extra: 0,
        demo: 'normal',
        loading: false,
        vSel: 'v1',
        aSel: 'INV-1038',
      });
      this.toast('Demo data restored');
    } catch (e) {
      this.set({ loading: false, error: true });
    }
  }

  /* ----- view models ----- */
  rowVM(v) {
    const s = S[v.sid],
      d = v.f.due ? daysTo(v.f.due) : null,
      vals = Object.values(v.conf),
      closed = ['paid', 'rejected', 'approved'].includes(v.status);
    const conf = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    return {
      id: v.id,
      number: v.f.number,
      supplier: s.name,
      place: s.city + ', ' + s.cc,
      date: dfmt(v.f.date),
      dueM: v.f.due ? 'due ' + dfmt(v.f.due) : 'no due date',
      due: v.f.due ? dfmt(v.f.due) : 'Missing',
      dueNote: v.f.due && !closed ? inDays(d) : '',
      dueC: !v.f.due || (d <= 3 && !closed) ? '#855000' : '#5A6582',
      total: eur(num(v.f.total)),
      conf,
      status: v.status,
      open: () => this.open(v.id),
      peek: (e) => {
        e && e.stopPropagation && e.stopPropagation();
        this.setState({ preview: v.id });
      },
    };
  }
  stats(n) {
    const h = HIST.map((r, i) => ({
      m: MON[i],
      v: r[0] + (i === 11 ? this.state.extra : 0),
      auto: r[1],
      min: r[2],
      val: r[3],
      t: r[4],
      disc: r[4].reduce((a, b) => a + b, 0),
    })).slice(-n);
    const sum = (f) => h.reduce((a, r) => a + f(r), 0),
      vol = sum((r) => r.v),
      base = num(this.state.set.base),
      min = sum((r) => r.v * r.min) / vol;
    const hrs = Math.max(
      0,
      sum((r) => (r.v * (base - r.min)) / 60),
    );
    return {
      h,
      vol,
      val: sum((r) => r.val),
      min,
      hrs,
      disc: sum((r) => r.disc),
      auto: (sum((r) => (r.v * r.auto) / 100) / vol) * 100,
      save: hrs * num(this.state.set.rate),
      types: [0, 1, 2, 3, 4].map((k) => sum((r) => r.t[k])),
      bars: h.map((r) => {
        const a = Math.round((r.v * r.auto) / 100);
        return { label: r.m, a, b: r.v - a };
      }),
    };
  }
  ranges(key, list) {
    return list.map((n) => ({
      label: n + ' months',
      on: this.state[key] === n,
      cls: this.state[key] === n ? 'seg on' : 'seg',
      pick: () => this.setState({ [key]: n }),
    }));
  }
  overview() {
    const s = this.state,
      st = this.stats(s.oRange),
      open = s.issues.filter((i) => i.open),
      pend = s.inv.filter((v) => v.status === 'pending');
    const all = [
      ['pending', 'Pending approval', '#1D2C5E'],
      ['flagged', 'Flagged', '#C2503F'],
      ['review', 'Needs review', '#7C81E4'],
      ['second', 'Second approval', '#4A5FA5'],
      ['correction', 'Correction requested', '#D9A441'],
      ['approved', 'Approved', '#2F8573'],
      ['paid', 'Paid', '#A9B3CA'],
      ['rejected', 'Rejected', '#D3D8E4'],
    ];
    const N = s.inv.length || 1;
    const dist = all
      .map((a) => {
        const c = s.inv.filter((v) => v.status === a[0]).length;
        return {
          label: a[1],
          c,
          color: a[2],
          grow: c,
          pct: Math.round((c / N) * 100) + '%',
          pick: () => this.go('invoices', { fStatus: a[0], fText: '', fSup: 'all', page: 0 }),
        };
      })
      .filter((d) => d.c);
    const soon = s.inv.filter(
      (v) =>
        ['pending', 'second', 'flagged', 'review'].includes(v.status) && v.f.due && daysTo(v.f.due) <= 10,
    );
    const bank = open.find((i) => i.id === 'v1'),
      dup = open.find((i) => i.id === 'v2');
    const ins = [];
    if (bank)
      ins.push({
        t: 'Hold INV-1044 until someone calls Steinbach',
        b: 'Its bank account changed to one in Lithuania. €13,260.00 is at stake.',
        a: 'Review issue',
        go: () => this.go('validation', { vSel: 'v1', vOpen: true, vType: 'all', vShow: true }),
      });
    if (dup)
      ins.push({
        t: 'Nordhafen billed the same shipment twice',
        b: 'Rejecting INV-1048 avoids a second payment of €3,621.17.',
        a: 'Compare both',
        go: () => this.go('validation', { vSel: 'v2', vOpen: true, vType: 'all', vShow: true }),
      });
    if (soon.length)
      ins.push({
        t:
          soon.length +
          (soon.length === 1 ? ' invoice is' : ' invoices are') +
          ' due by ' +
          dshort(addDays(TODAY, 10)) +
          ' without final approval',
        b: 'Together they come to ' + eur(soon.reduce((a, v) => a + num(v.f.total), 0)) + '.',
        a: 'Open approvals',
        go: () => this.go('approvals', { aTab: 'pending' }),
      });
    ins.push({
      t: 'Solmar has had VAT errors on 8 invoices this year',
      b: 'A shared template check with their billing team could stop most of them.',
      a: 'View supplier',
      go: () => this.go('suppliers', { sSel: 'solm', sShow: true, sTab: 'issues' }),
    });
    const act = s.inv
      .flatMap((v) => v.log.slice(-1).map((l) => ({ l, v })))
      .sort((a, b) => {
        const k = (x) => {
          const m = x.l[0].match(/(\d+) (\w+), (\d+):(\d+)/);
          return MON.indexOf(m[2]) * 1e6 + m[1] * 1e4 + m[3] * 100 + +m[4];
        };
        return k(b) - k(a);
      })
      .slice(0, 6)
      .map(({ l, v }) => ({
        when: l[0],
        who: l[1],
        what: l[2],
        id: v.id,
        ai: l[1].includes('AI'),
        dot: l[1].includes('AI') ? 'dot ai' : 'dot',
        open: () => this.open(v.id),
      }));
    return {
      ranges: this.ranges('oRange', [6, 12]),
      bars: st.bars,
      dist,
      count: s.inv.length,
      ins: ins.slice(0, 4),
      act,
      kpi: [
        {
          k: 'Total invoice value',
          v: '€' + (st.val / 1000).toFixed(2) + 'M',
          n: 'Last ' + s.oRange + ' months',
          go: () => this.go('analytics'),
        },
        {
          k: 'Invoices processed',
          v: st.vol.toLocaleString('en-IE'),
          n: 'Last ' + s.oRange + ' months',
          go: () => this.go('invoices', { fStatus: 'all' }),
        },
        {
          k: 'Pending approvals',
          v: String(pend.length),
          n: eur0(pend.reduce((a, v) => a + num(v.f.total), 0)) + ' waiting',
          go: () => this.go('approvals', { aTab: 'pending' }),
        },
        {
          k: 'Flagged discrepancies',
          v: String(open.length),
          n: open.filter((i) => i.risk === 'high').length + ' high risk',
          go: () => this.go('validation', { vOpen: true }),
        },
        {
          k: 'Hours saved',
          v: Math.round(st.hrs).toLocaleString('en-IE'),
          n: 'Estimate',
          go: () => this.go('analytics'),
        },
      ],
    };
  }
  upload() {
    const s = this.state,
      sel = s.ups.find((u) => u.id === s.upSel),
      inv = sel && sel.inv && s.inv.find((v) => v.id === sel.inv);
    return {
      err: s.upErr,
      over: s.over ? 'drop over' : 'drop',
      has: s.ups.length > 0,
      none: !s.ups.length,
      dragOver: (e) => {
        e.preventDefault();
        if (!s.over) this.setState({ over: true });
      },
      leave: () => this.setState({ over: false }),
      drop: (e) => {
        e.preventDefault();
        this.addFiles(e.dataTransfer.files);
      },
      pick: (e) => {
        this.addFiles(e.target.files);
        e.target.value = '';
      },
      samples: () => {
        this.setState({ upErr: '' });
        this.queue(this.sampleFiles());
      },
      rows: s.ups.map((u) => ({
        ...u,
        sz: u.size < 0.1 ? Math.max(1, Math.round(u.size * 1024)) + ' KB' : u.size.toFixed(1) + ' MB',
        ext: u.name.split('.').pop().toUpperCase(),
        label: u.err ? 'Failed' : STAGES[u.stage],
        cls: u.id === s.upSel ? 'uprow on' : 'uprow',
        w: (u.stage === 0 ? u.pct * 0.4 : Math.min(100, 40 + (u.stage - 1) * 20 + u.pct * 0.2)).toFixed(0),
        bar: u.err ? '#B3372B' : u.stage === 4 ? '#0B6353' : '#4A4FD8',
        done: u.stage === 4,
        busy: u.stage < 4 && !u.err,
        pick: () => this.setState({ upSel: u.id }),
        retry: () => {
          this.setState((z) => ({
            ups: z.ups.map((x) => (x.id === u.id ? { ...x, err: '', fail: false, stage: 1, pct: 0 } : x)),
            upSel: u.id,
          }));
          if (!this.timer) this.timer = setInterval(() => this.tick(), 160);
        },
        open: () => this.open(u.inv, 'upload'),
      })),
      sel: sel
        ? {
            name: sel.name,
            img: sel.url,
            hasImg: !!sel.url,
            doc: inv ? inv.doc : null,
            hasDoc: !!inv && !sel.url,
            wait: !inv && !sel.url,
            waitT: sel.err ? 'No preview' : sel.stage < 1 ? 'Uploading' : 'Reading the document',
            own: !!sel.own && !!inv,
            inv: !!inv,
            open: () => this.open(sel.inv, 'upload'),
            steps: STAGES.slice(0, 4).map((t, i) => {
              const d = sel.stage > i,
                a = sel.stage === i;
              return {
                t,
                st: sel.err && a ? 'Failed' : d ? 'Done' : a ? 'In progress' : 'Waiting',
                c: sel.err && a ? '#A32A1F' : d ? '#0B6353' : a ? '#3A3FB8' : '#5A6582',
                tick: sel.err && a ? 'tk bad' : d ? 'tk done' : a ? 'tk now' : 'tk',
              };
            }),
            found: inv
              ? [
                  ['Supplier', inv.f.supplier],
                  ['Invoice number', inv.f.number],
                  ['Total', eur(num(inv.f.total))],
                ].map((x) => ({ k: x[0], v: x[1] }))
              : [],
          }
        : null,
      hasSel: !!sel,
      recent: s.inv.slice(0, 4).map((v) => ({ ...this.rowVM(v), file: v.file })),
      hasRecent: s.inv.length > 0,
    };
  }
  invoices() {
    const s = this.state,
      t = s.fText.toLowerCase().trim();
    const base = s.inv.filter(
      (v) =>
        (s.fSup === 'all' || v.sid === s.fSup) &&
        (!t ||
          (v.id + ' ' + v.f.number + ' ' + S[v.sid].name + ' ' + v.f.po + ' ' + v.f.total)
            .toLowerCase()
            .includes(t)),
    );
    const key = {
      n: (v) => v.n,
      supplier: (v) => S[v.sid].name,
      date: (v) => v.f.date,
      due: (v) => v.f.due || '9',
      total: (v) => num(v.f.total),
    }[s.sort];
    const list = base
      .filter((v) => s.fStatus === 'all' || v.status === s.fStatus)
      .sort((a, b) => {
        const x = key(a),
          y = key(b);
        return (x < y ? -1 : x > y ? 1 : 0) * s.dir;
      });
    const per = 10,
      pages = Math.max(1, Math.ceil(list.length / per)),
      pg = Math.min(s.page, pages - 1);
    const so = (k) => ({
      go: () => this.setState({ sort: k, dir: s.sort === k ? -s.dir : k === 'supplier' ? 1 : -1, page: 0 }),
      a: s.sort === k ? (s.dir > 0 ? '↑' : '↓') : '',
    });
    return {
      text: s.fText,
      onText: (e) => this.setState({ fText: e.target.value, page: 0 }),
      sup: s.fSup,
      onSup: (e) => this.setState({ fSup: e.target.value, page: 0 }),
      tabs: [
        ['all', 'All'],
        ['review', 'Needs review'],
        ['flagged', 'Flagged'],
        ['pending', 'Pending approval'],
        ['second', 'Second approval'],
        ['correction', 'Correction'],
        ['approved', 'Approved'],
        ['paid', 'Paid'],
        ['rejected', 'Rejected'],
      ]
        .map((x) => ({
          label: x[1],
          c: base.filter((v) => x[0] === 'all' || v.status === x[0]).length,
          cls: s.fStatus === x[0] ? 'tab on' : 'tab',
          on: s.fStatus === x[0],
          pick: () => this.setState({ fStatus: x[0], page: 0 }),
        }))
        .filter((x) => x.c || x.on || x.label === 'All'),
      rows: list.slice(pg * per, pg * per + per).map((v) => this.rowVM(v)),
      has: list.length > 0,
      none: !list.length,
      clear: () =>
        s.inv.length ? this.setState({ fText: '', fStatus: 'all', fSup: 'all', page: 0 }) : this.go('upload'),
      et: s.inv.length ? 'No invoices match' : 'No invoices yet',
      eb: s.inv.length
        ? 'Try a different supplier or clear the filters.'
        : 'Upload your first invoice to see it here.',
      ea: s.inv.length ? 'Clear filters' : 'Upload invoices',
      so: { n: so('n'), supplier: so('supplier'), date: so('date'), due: so('due'), total: so('total') },
      info: list.length
        ? pg * per + 1 + '–' + Math.min(list.length, pg * per + per) + ' of ' + list.length
        : '',
      sum: eur(list.reduce((a, v) => a + num(v.f.total), 0)),
      prev: () => this.setState({ page: Math.max(0, pg - 1) }),
      next: () => this.setState({ page: Math.min(pages - 1, pg + 1) }),
      noPrev: pg === 0,
      noNext: pg >= pages - 1,
    };
  }
  detail() {
    const s = this.state,
      v = s.inv.find((x) => x.id === s.detail) || s.inv[0];
    if (!v) return { none: true };
    const ro = !['review', 'flagged'].includes(v.status),
      iss = s.issues.filter((i) => i.inv === v.id && i.open),
      ix = s.inv.indexOf(v);
    const fld = (k) => {
      const miss = String(v.f[k]).trim() === '',
        c = v.conf[k],
        ok = !!v.ok[k],
        low = !ro && !ok && !miss && c < 90;
      const money = ['net', 'tax', 'total'].includes(k);
      return {
        k,
        id: 'f-' + k,
        label: FLAB[k],
        type: k === 'date' || k === 'due' ? 'date' : 'text',
        value: money && typeof v.f[k] === 'number' ? v.f[k].toFixed(2) : String(v.f[k]),
        conf: miss ? 0 : c,
        ok: ok && !miss,
        ro,
        can: !ro && !ok && !miss,
        cls:
          'fld' +
          (miss ? ' miss' : low ? ' low' : '') +
          (ok && !miss ? ' ok' : '') +
          (s.focus === k ? ' foc' : ''),
        miss,
        note: miss
          ? k === 'po'
            ? 'Not on the document. The approver will see this.'
            : 'Not found on the document. Enter it by hand.'
          : low
            ? 'Hard to read. Compare with the original.'
            : '',
        change: (e) => {
          const val = e.target.value;
          this.patch(v.id, (x) => ({ ...x, f: { ...x.f, [k]: val }, ok: { ...x.ok, [k]: true } }));
          this.setState({ dErr: '' });
        },
        focus: () => this.setState({ focus: k }),
        yes: () => this.patch(v.id, (x) => ({ ...x, ok: { ...x.ok, [k]: true } })),
      };
    };
    const need = FKEYS.filter((k) => !v.ok[k] && (String(v.f[k]).trim() === '' || v.conf[k] < 90)).length,
      left = FKEYS.filter((k) => !v.ok[k] && String(v.f[k]).trim() !== '').length;
    const go2 = {
      review: ['Validate and send for approval', () => this.sendOn(v)],
      flagged: iss.length
        ? [
            'Resolve ' + (iss.length === 1 ? 'issue' : iss.length + ' issues'),
            () => this.go('validation', { vSel: iss[0].id, vOpen: true, vType: 'all', vShow: true }),
          ]
        : ['Validate and send for approval', () => this.sendOn(v)],
      pending: [
        'Open in Approval Center',
        () => this.go('approvals', { aSel: v.id, aTab: 'pending', aShow: true }),
      ],
    }[v.status] || [
      'View approval history',
      () =>
        this.go('approvals', {
          aSel: v.id,
          aTab: v.status === 'second' ? 'pending' : 'history',
          aShow: true,
        }),
    ];
    return {
      id: v.id,
      number: v.f.number,
      supplier: S[v.sid].name,
      status: v.status,
      file: v.file,
      doc: v.doc,
      fs: s.w < 860 ? s.fs * 0.64 : s.fs,
      focusDoc: s.focus,
      zin: () => this.setState({ fs: Math.min(16, s.fs + 1) }),
      zout: () => this.setState({ fs: Math.max(7, s.fs - 1) }),
      zl: Math.round((s.fs / 10.5) * 100) + '%',
      groups: [
        ['Supplier', ['supplier', 'vatId']],
        ['Document', ['number', 'date', 'due', 'po']],
        ['Amounts', ['currency', 'net', 'rate', 'tax', 'total']],
        ['Payment details', ['iban', 'terms']],
      ].map((g) => ({ t: g[0], f: g[1].map(fld) })),
      lines: v.lines.map((l, i) => {
        const up = (key) => (e) => {
          const val = e.target.value;
          this.patch(v.id, (x) => ({
            ...x,
            lines: x.lines.map((y, j) => (j === i ? { ...y, [key]: val } : y)),
          }));
        };
        return {
          desc: l.desc,
          qty: String(l.qty),
          unit: String(l.unit),
          amt: eur(num(l.qty) * num(l.unit)),
          ro,
          cd: up('desc'),
          cq: up('qty'),
          cu: up('unit'),
          foc: () => this.setState({ focus: 'lines' }),
          n: i + 1,
        };
      }),
      checks: mathChecks(v).map((c) => ({ ...c, bad: !c.ok, cls: c.ok ? 'tk done' : 'tk bad' })),
      need: ro
        ? 'Sent on after review'
        : need
          ? need + (need === 1 ? ' field needs' : ' fields need') + ' your attention'
          : 'All fields are ready',
      needC: ro ? '#4A5675' : need ? '#855000' : '#0B6353',
      canAll: !ro && left > 0,
      all: () => {
        this.patch(v.id, (x) => ({
          ...x,
          ok: Object.fromEntries(
            FKEYS.filter((k) => x.ok[k] || (String(x.f[k]).trim() !== '' && x.conf[k] >= 90)).map((k) => [
              k,
              true,
            ]),
          ),
        }));
        this.toast('High-confidence fields confirmed');
      },
      ro,
      roT: 'This invoice has already been sent on, so its data is locked.',
      hasIss: iss.length > 0,
      iss: iss.map((i) => ({
        t: i.title,
        go: () => this.go('validation', { vSel: i.id, vOpen: true, vType: 'all', vShow: true }),
      })),
      err: s.dErr,
      act: s.busy ? 'Validating…' : go2[0],
      go: go2[1],
      busy: s.busy,
      back: () => this.go(s.from === 'detail' ? 'invoices' : s.from),
      backL: (NAV.find((n) => n[0] === s.from) || NAV[2])[1],
      prev: () => this.open(s.inv[Math.max(0, ix - 1)].id, s.from),
      next: () => this.open(s.inv[Math.min(s.inv.length - 1, ix + 1)].id, s.from),
      noPrev: ix <= 0,
      noNext: ix >= s.inv.length - 1,
      tabs: [
        ['doc', 'Original'],
        ['data', 'Extracted data'],
      ].map((t) => ({
        label: t[1],
        on: s.docTab === t[0],
        cls: s.docTab === t[0] ? 'seg on' : 'seg',
        pick: () => this.setState({ docTab: t[0] }),
      })),
      paneD: s.docTab === 'doc' ? 'pane docpane show' : 'pane docpane',
      paneF: s.docTab === 'data' ? 'pane show' : 'pane',
    };
  }
  validation() {
    const s = this.state,
      pool = s.issues.filter((i) => i.open === s.vOpen),
      W = { high: 0, medium: 1, low: 2 };
    const list = pool
      .filter((i) => s.vType === 'all' || i.type === s.vType)
      .sort((a, b) => W[a.risk] - W[b.risk]);
    const i = list.find((x) => x.id === s.vSel) || list[0],
      v = i && s.inv.find((x) => x.id === i.inv);
    const opn = s.issues.filter((x) => x.open),
      risk = opn
        .map((x) => x.inv)
        .filter((x, k, a) => a.indexOf(x) === k)
        .reduce((a, id) => a + num((s.inv.find((z) => z.id === id) || { f: { total: 0 } }).f.total), 0);
    return {
      cls: 'md' + (s.vShow ? ' showd' : ''),
      back: () => this.setState({ vShow: false }),
      sum: opn.length ? opn.length + ' open issues on invoices worth ' + eur(risk) : 'No open issues',
      view: [
        [true, 'Open', opn.length],
        [false, 'Resolved', s.issues.length - opn.length],
      ].map((x) => ({
        label: x[1] + ' ' + x[2],
        on: s.vOpen === x[0],
        cls: s.vOpen === x[0] ? 'seg on' : 'seg',
        pick: () => this.setState({ vOpen: x[0], vType: 'all' }),
      })),
      types: [['all', 'All types'], ...Object.entries(TYPES)].map((x) => ({
        label: x[1],
        c: pool.filter((p) => x[0] === 'all' || p.type === x[0]).length,
        on: s.vType === x[0],
        cls: s.vType === x[0] ? 'tab on' : 'tab',
        pick: () => this.setState({ vType: x[0] }),
      })),
      rows: list.map((x) => {
        const y = s.inv.find((z) => z.id === x.inv);
        return {
          title: x.title,
          meta: x.inv + ' · ' + (y ? S[y.sid].name : ''),
          amt: y ? eur(num(y.f.total)) : '',
          risk: x.risk,
          cls: i && i.id === x.id ? 'lrow on' : 'lrow',
          pick: () => this.setState({ vSel: x.id, vShow: true }),
        };
      }),
      has: list.length > 0,
      none: !list.length,
      et: s.vOpen ? 'Nothing left to review' : 'No resolved issues yet',
      eb: s.vOpen ? 'Every flagged issue has a decision.' : 'Issues you resolve appear here with the reason.',
      d:
        i && v
          ? {
              title: i.title,
              type: TYPES[i.type],
              risk: i.risk,
              why: i.why,
              ev: i.ev.map((e) => ({ k: e[0], a: e[1], b: e[2] })),
              h1: i.evh ? i.evh[0] : 'On the invoice',
              h2: i.evh ? i.evh[1] : 'Expected',
              rec: i.rec,
              open: i.open,
              shut: !i.open,
              how: i.how,
              note: i.note,
              hasNote: !!i.note,
              al: i.al,
              alt: i.alt,
              go: () => this.askIssue(i),
              goAlt: () => this.askIssue(i, 'alt'),
              inv: v.id,
              supplier: S[v.sid].name,
              total: eur(num(v.f.total)),
              due: dfmt(v.f.due),
              view: () => this.open(v.id),
              peek: () => this.setState({ preview: v.id }),
              main: i.act === 'reject' ? 'btn danger' : 'btn pri',
            }
          : null,
    };
  }
  approvals() {
    const s = this.state,
      P = ['pending', 'second'],
      H = ['approved', 'paid', 'rejected', 'correction'],
      list = s.inv
        .filter((v) => (s.aTab === 'pending' ? P : H).includes(v.status))
        .sort((a, b) => (a.f.due < b.f.due ? -1 : 1));
    const v = list.find((x) => x.id === s.aSel) || list[0];
    let d = null;
    if (v) {
      const two = this.two(v) || v.status === 'second',
        st = v.status,
        mine = st === 'pending',
        out = st === 'rejected' || st === 'correction',
        fin = st === 'approved' || st === 'paid';
      const steps = [
        ['Extracted', 'Simulated AI', 'done'],
        ['Validated', 'Rules and reviewer', 'done'],
        ['Finance manager', 'Elena Marchetti', mine ? 'now' : out ? 'bad' : 'done'],
      ];
      if (two) steps.push(['CFO', 'Tomasz Reinholt', st === 'second' ? 'now' : fin ? 'done' : '']);
      steps.push([
        'Payment release',
        'Treasury, outside InvoiceIQ',
        st === 'paid' ? 'done' : st === 'approved' ? 'now' : '',
      ]);
      const match = v.f.iban === S[v.sid].iban,
        dd = v.f.due ? daysTo(v.f.due) : 0;
      d = {
        id: v.id,
        supplier: S[v.sid].name,
        number: v.f.number,
        total: eur(num(v.f.total)),
        status: st,
        due: dfmt(v.f.due),
        dueN: st === 'pending' || st === 'second' ? inDays(dd) : '',
        net: eur(num(v.f.net)),
        tax: eur(num(v.f.tax)) + ' (' + v.f.rate + '%)',
        po: v.f.po || 'Missing',
        iban: v.f.iban,
        steps: steps.map((x) => ({
          t: x[0],
          w: x[1],
          cls: 'tk ' + x[2],
          c: x[2] === 'now' ? '#3A3FB8' : x[2] ? '#0F1A38' : '#5A6582',
        })),
        checks: [
          [match, match ? 'IBAN matches the supplier record' : 'IBAN differs from the supplier record'],
          [!!v.f.po, v.f.po ? 'Matched to ' + v.f.po : 'No PO number on the invoice'],
          [
            mathChecks(v).every((c) => c.ok),
            mathChecks(v).every((c) => c.ok) ? 'Amounts and VAT add up' : 'Amounts or VAT do not add up',
          ],
          [
            true,
            two
              ? 'Over ' + eur0(this.limit) + ', so two people must approve'
              : 'One approval is enough under ' + eur0(this.limit),
          ],
        ].map((c) => ({ t: c[1], cls: c[0] ? 'tk done' : 'tk warn' })),
        mine,
        second: st === 'second',
        log: [...v.log]
          .reverse()
          .map((l) => ({
            when: l[0],
            who: l[1],
            what: l[2],
            dot: l[1].includes('AI') || l[1] === 'System' ? 'dot ai' : 'dot',
          })),
        com: v.comments.map((c) => ({
          who: c[0],
          when: c[1],
          t: c[2],
          in: c[0]
            .split(' ')
            .map((z) => z[0])
            .join(''),
        })),
        noCom: !v.comments.length,
        approve: () =>
          this.ask('approve', {
            id: v.id,
            title: 'Approve ' + v.id + '?',
            go: 'Approve invoice',
            tick: true,
            sum: true,
          }),
        reject: () =>
          this.ask('reject', { id: v.id, title: 'Reject ' + v.id + '?', go: 'Reject invoice', need: true }),
        fix: () =>
          this.ask('correction', {
            id: v.id,
            title: 'Request a correction for ' + v.id,
            go: 'Record request',
            need: true,
          }),
        peek: () => this.setState({ preview: v.id }),
        view: () => this.open(v.id),
        remind: () => {
          this.patch(v.id, (x) => this.logged(x, 'Reminder noted for Tomasz Reinholt'));
          this.toast('Reminder recorded. The demo does not send messages.');
        },
      };
    }
    return {
      cls: 'md' + (s.aShow ? ' showd' : ''),
      back: () => this.setState({ aShow: false }),
      sum:
        list.length +
        (list.length === 1 ? ' invoice, ' : ' invoices, ') +
        eur(list.reduce((a, x) => a + num(x.f.total), 0)),
      view: [
        ['pending', 'Waiting', P],
        ['history', 'History', H],
      ].map((x) => ({
        label: x[1] + ' ' + s.inv.filter((z) => x[2].includes(z.status)).length,
        on: s.aTab === x[0],
        cls: s.aTab === x[0] ? 'seg on' : 'seg',
        pick: () => this.setState({ aTab: x[0], aSel: null }),
      })),
      rows: list.map((x) => {
        const n = x.f.due ? daysTo(x.f.due) : 0;
        return {
          title: S[x.sid].name,
          meta: x.id + ' · ' + (s.aTab === 'pending' ? 'due ' + dshort(x.f.due) : dfmt(x.f.date)),
          late: s.aTab === 'pending' && n <= 3,
          amt: eur(num(x.f.total)),
          status: x.status,
          cls: v && v.id === x.id ? 'lrow on' : 'lrow',
          pick: () => this.setState({ aSel: x.id, aShow: true, comment: '' }),
        };
      }),
      has: list.length > 0,
      none: !list.length,
      et: s.aTab === 'pending' ? 'No invoices waiting for approval' : 'No decisions yet',
      eb:
        s.aTab === 'pending'
          ? 'New ones appear here once they pass validation.'
          : 'Approved, rejected and returned invoices appear here.',
      d,
      comment: s.comment,
      onComment: (e) => this.setState({ comment: e.target.value }),
      noSend: !s.comment.trim(),
      send: () => {
        const t = s.comment.trim();
        if (!t || !v) return;
        this.patch(v.id, (x) => ({ ...x, comments: [...x.comments, ['Elena Marchetti', this.now(), t]] }));
        this.setState({ comment: '' });
      },
    };
  }
  suppliers() {
    const s = this.state,
      t = s.sText.toLowerCase(),
      out = (id) =>
        s.inv
          .filter((v) => v.sid === id && !['paid', 'rejected'].includes(v.status))
          .reduce((a, v) => a + num(v.f.total), 0);
    const list = SUP.filter((x) => (x.name + x.city + x.country + x.cat).toLowerCase().includes(t)).sort(
        (a, b) => out(b.id) - out(a.id),
      ),
      x = list.find((y) => y.id === s.sSel) || list[0];
    const h = x ? s.inv.filter((v) => v.sid === x.id) : [],
      rt = x ? x.rec.reduce((a, r) => a + r[1], 0) : 0,
      op = x ? s.issues.filter((i) => i.open && h.some((v) => v.id === i.inv)) : [];
    return {
      cls: 'md' + (s.sShow ? ' showd' : ''),
      back: () => this.setState({ sShow: false }),
      text: s.sText,
      onText: (e) => this.setState({ sText: e.target.value }),
      sum:
        'Your ' +
        SUP.length +
        ' largest suppliers, ' +
        eur(SUP.reduce((a, y) => a + out(y.id), 0)) +
        ' outstanding',
      rows: list.map((y) => ({
        title: y.name,
        meta: y.city + ', ' + y.country,
        amt: eur(out(y.id)),
        ink: y.ink,
        shape: y.shape === '0' ? '4px' : y.shape,
        mark: y.name[0],
        cls: x && x.id === y.id ? 'lrow on' : 'lrow',
        pick: () => this.setState({ sSel: y.id, sShow: true }),
      })),
      has: list.length > 0,
      none: !list.length,
      clear: () => this.setState({ sText: '' }),
      d: x
        ? {
            name: x.name,
            mark: x.name[0],
            ink: x.ink,
            shape: x.shape === '0' ? '6px' : x.shape,
            cat: x.cat,
            stats: [
              ['Outstanding', eur(out(x.id))],
              ['Spend in 2026', eur0(x.spend)],
              ['Invoices in 2026', String(x.count)],
              ['Discrepancy rate', ((rt / x.count) * 100).toFixed(1) + '%'],
            ].map((z) => ({ k: z[0], v: z[1] })),
            facts: [
              ['Address', x.addr],
              ['VAT ID', x.vat],
              ['IBAN on record', x.iban],
              ['Payment terms', x.terms + ' days'],
              ['Billing contact', x.email],
              ['Supplier since', String(x.since)],
            ].map((z) => ({ k: z[0], v: z[1] })),
            tabs: [
              ['history', 'Invoice history ' + h.length],
              ['due', 'Outstanding payments'],
              ['issues', 'Recurring discrepancies'],
            ].map((z) => ({
              label: z[1],
              on: s.sTab === z[0],
              cls: s.sTab === z[0] ? 'tab on' : 'tab',
              pick: () => this.setState({ sTab: z[0] }),
            })),
            isI: s.sTab === 'issues',
            isH: s.sTab !== 'issues',
            rows: h
              .filter((v) => s.sTab === 'history' || !['paid', 'rejected'].includes(v.status))
              .map((v) => this.rowVM(v)),
            hasR:
              h.filter((v) => s.sTab === 'history' || !['paid', 'rejected'].includes(v.status)).length > 0,
            noR: !h.filter((v) => s.sTab === 'history' || !['paid', 'rejected'].includes(v.status)).length,
            rec: x.rec.map((r) => ({ t: r[0], c: r[1], w: (r[1] / 11) * 100 })),
            hasRec: x.rec.length > 0,
            noRec: !x.rec.length,
            openI: op.map((i) => ({
              t: i.title,
              id: i.inv,
              go: () => this.go('validation', { vSel: i.id, vOpen: true, vType: 'all', vShow: true }),
            })),
            hasOpen: op.length > 0,
          }
        : null,
    };
  }
  analytics() {
    const st = this.stats(this.state.range),
      max = Math.max(...st.types),
      a = st.h[0],
      z = st.h[st.h.length - 1],
      b = this.state.set;
    return {
      ranges: this.ranges('range', [3, 6, 12]),
      bars: st.bars,
      time: st.h.map((r) => ({ label: r.m, a: r.min })),
      rate: st.h.map((r) => ({ label: r.m, a: (r.disc / r.v) * 100 })),
      n1: ['Average review time'],
      n2: ['Discrepancy rate'],
      auto: st.auto.toFixed(0) + '%',
      autoN: 'Up from ' + a.auto + '% in ' + a.m + ' to ' + z.auto + '% in ' + z.m,
      min: st.min.toFixed(1) + ' min',
      minN: a.min + ' min in ' + a.m + ', ' + z.min + ' min in ' + z.m,
      disc: ((st.disc / st.vol) * 100).toFixed(1) + '%',
      discN: st.disc + ' of ' + st.vol.toLocaleString('en-IE') + ' invoices',
      vol: st.vol.toLocaleString('en-IE'),
      volN: Math.round(st.vol / st.h.length) + ' a month on average',
      save: eur0(st.save),
      hrs: Math.round(st.hrs).toLocaleString('en-IE'),
      how:
        b.base +
        ' min by hand, less ' +
        st.min.toFixed(1) +
        ' min of review, across ' +
        st.vol.toLocaleString('en-IE') +
        ' invoices at €' +
        b.rate +
        ' an hour.',
      types: Object.values(TYPES)
        .map((t, i) => ({ t, c: st.types[i], w: (st.types[i] / max) * 100 }))
        .sort((x, y) => y.c - x.c),
      change: () => this.go('settings'),
    };
  }
  settings() {
    const b = this.state.set,
      up = (k) => (e) => {
        const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value.replace(/[^\d.]/g, '');
        this.setState((s) => ({ set: { ...s.set, [k]: v } }));
      };
    return {
      b,
      th: up('threshold'),
      sec: up('second'),
      tol: up('tol'),
      base: up('base'),
      rate: up('rate'),
      rules: [
        ['dup', 'Duplicate invoices', 'Same supplier, PO and total within 60 days'],
        ['totals', 'Totals', 'Lines, net amount, VAT and total must agree'],
        ['tax', 'VAT treatment', 'Rate and amount agree, and cross-border rules apply'],
        ['bank', 'Bank details', 'IBAN must match the supplier record'],
      ].map((r) => ({ id: 'r-' + r[0], t: r[1], b: r[2], on: b[r[0]], ch: up(r[0]) })),
      ints: [
        ['Python backend', 'Receives files and runs extraction and validation', 'POST /invoices/:id/extract'],
        ['Claude API', 'Reads documents and explains discrepancies', 'Called by the backend'],
        ['Supabase', 'Stores invoices, decisions and the audit trail', 'Table: invoices'],
        ['n8n', 'Sends reminders and correction requests', 'Webhook: invoice.updated'],
      ].map((r) => ({ t: r[0], b: r[1], c: r[2] })),
      empty: () => this.demo('empty'),
      error: () => this.demo('error'),
      reset: () => this.demo('reset'),
    };
  }
  renderVals() {
    setTolerance(num(this.state.set.tol));
    const s = this.state,
      q = s.q.toLowerCase().trim(),
      blank = !s.inv.length,
      m = s.modal,
      mv = m && s.inv.find((v) => v.id === m.id),
      pv = s.preview && s.inv.find((v) => v.id === s.preview),
      scr = s.screen,
      live = !s.loading && !s.error;
    const nCount = {
      validation: s.issues.filter((i) => i.open).length,
      approvals: s.inv.filter((v) => v.status === 'pending').length,
    };
    const is = {};
    NAV.forEach((n) => {
      is[n[0]] = live && scr === n[0];
    });
    is.detail = live && scr === 'detail';
    const need0 = blank && ['overview', 'analytics', 'detail'].includes(scr) && live;
    if (need0) is[scr] = false;
    const hits = q
      ? [
          ...s.inv
            .filter((v) =>
              (v.id + ' ' + v.f.number + ' ' + S[v.sid].name + ' ' + v.f.po).toLowerCase().includes(q),
            )
            .slice(0, 5)
            .map((v) => ({
              t: v.id + ' · ' + v.f.number,
              b: S[v.sid].name + ', ' + eur(num(v.f.total)),
              go: () => {
                this.setState({ q: '' });
                this.open(v.id);
              },
            })),
          ...SUP.filter((x) => x.name.toLowerCase().includes(q))
            .slice(0, 3)
            .map((x) => ({
              t: x.name,
              b: 'Supplier in ' + x.city,
              go: () => {
                this.setState({ q: '' });
                this.go('suppliers', { sSel: x.id, sText: '', sShow: true });
              },
            })),
        ]
      : [];
    const mode = s.w < 860 ? 'n m' : s.w < 1200 ? 'm' : 'w';
    return {
      root: this.setRoot,
      mainRef: this.setMain,
      mode: 'app ' + mode + (s.navOpen ? ' nav-open' : ''),
      small: s.w < 860,
      ph: s.w < 860 ? 'Search' : 'Search invoices and suppliers',
      openNav: () => this.setState({ navOpen: true }),
      closeNav: () => this.setState({ navOpen: false }),
      navOpen: s.navOpen,
      nav: NAV.map((n) => {
        const on = scr === n[0] || (scr === 'detail' && n[0] === 'invoices');
        return {
          label: n[1],
          d: ICON[n[0]],
          on: on ? 'page' : undefined,
          cls: on ? 'nv on' : 'nv',
          c: nCount[n[0]] || 0,
          has: !!nCount[n[0]],
          go: () => this.go(n[0], { vShow: false, aShow: false, sShow: false }),
        };
      }),
      q: s.q,
      onQ: (e) => this.setState({ q: e.target.value, qOpen: true }),
      focQ: () => this.setState({ qOpen: true }),
      blurQ: () => setTimeout(() => this.set({ qOpen: false }), 180),
      hits,
      showHits: s.qOpen && !!q,
      noHits: !hits.length,
      toUpload: () => this.go('upload'),
      is,
      loading: s.loading,
      error: s.error && !s.loading,
      retry: () => this.demo('reset'),
      blank: need0,
      k6: [1, 2, 3, 4, 5, 6].map((i) => ({ i })),
      k5: [1, 2, 3, 4, 5].map((i) => ({ i })),
      ov: is.overview ? this.overview() : null,
      up: is.upload ? this.upload() : null,
      li: is.invoices ? this.invoices() : null,
      dt: is.detail ? this.detail() : null,
      va: is.validation ? this.validation() : null,
      ap: is.approvals ? this.approvals() : null,
      su: is.suppliers ? this.suppliers() : null,
      an: is.analytics ? this.analytics() : null,
      se: is.settings ? this.settings() : null,
      toasts: s.toasts.map((t) => ({
        ...t,
        cls: t.kind === 'err' ? 'tk bad' : 'tk done',
        hasU: !!t.undo,
        un: () => {
          this.drop(t.id);
          t.undo();
        },
        x: () => this.drop(t.id),
      })),
      modal: m
        ? {
            title: m.title,
            go: s.mBusy ? 'Saving…' : m.go,
            cls: m.kind === 'reject' ? 'btn danger' : 'btn pri',
            need: !!m.need,
            lab: m.need
              ? m.kind === 'correction'
                ? 'What should the supplier correct?'
                : 'Reason'
              : 'Note (optional)',
            tick: !!m.tick,
            ticked: s.mTick,
            sup: mv ? S[mv.sid].name : '',
            total: mv ? eur(num(mv.f.total)) : '',
            iban: mv ? mv.f.iban : '',
            note: {
              approve:
                mv && this.two(mv)
                  ? 'This is over ' +
                    eur0(this.limit) +
                    ', so Tomasz Reinholt must approve it too. No payment is made from InvoiceIQ.'
                  : 'Approval lets Treasury release the payment in the bank portal. No payment is made from InvoiceIQ.',
              reject: 'The invoice is closed and kept in the audit trail.',
              correction:
                'The invoice is paused until a corrected version arrives. The demo records the request but sends no email.',
              apply: 'The change is marked as confirmed by you. The original document stays as it is.',
              dismiss: 'The issue closes and your decision is kept in the audit trail.',
            }[m.kind],
          }
        : null,
      hasModal: !!m,
      dlg: this.setDlg,
      mText: s.mText,
      onM: (e) => this.setState({ mText: e.target.value, mErr: '' }),
      onT: (e) => this.setState({ mTick: e.target.checked, mErr: '' }),
      mErr: s.mErr,
      mBusy: s.mBusy,
      okM: () => this.confirm(),
      noM: () => this.setState({ modal: null }),
      hasPv: !!pv,
      pv: pv
        ? { id: pv.id, file: pv.file, doc: pv.doc, fs: s.w < 860 ? 7 : 11.5, open: () => this.open(pv.id) }
        : null,
      noP: () => this.setState({ preview: null }),
    };
  }
  render() {
    const vm = this.renderVals();
    return (
      <div ref={vm.root} className={vm.mode}>
        <button type="button" className="scrim" aria-label="Close menu" onClick={vm.closeNav} />
        <aside className="side">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '2px 10px 20px',
              color: '#fff',
            }}
          >
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none">
              <path d="M4 2h12l6 6v16H4z" fill="#4A4FD8" />
              <path d="M16 2v6h6z" fill="#A9ADF0" />
              <path d="M8.5 19v-4M12 19v-7M15.5 19v-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span style={{ fontSize: '17px', fontWeight: 600, letterSpacing: '-.01em' }}>InvoiceIQ</span>
          </div>
          <nav aria-label="Main" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {vm.nav.map((n, idx) => (
              <button key={n.id ?? idx} type="button" className={n.cls} aria-current={n.on} onClick={n.go}>
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={n.d} />
                </svg>
                <span>{n.label}</span>
                {n.has && <span className="ct num">{n.c}</span>}
              </button>
            ))}
          </nav>
          <div
            style={{
              marginTop: 'auto',
              padding: '24px 10px 0',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <p style={{ fontSize: '12.5px', lineHeight: 1.5, color: '#A3AECB' }}>
              Demonstration. Companies are fictional and AI output is simulated.
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingTop: '14px',
                borderTop: '1px solid #202B52',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#E4E7FA',
                  color: '#24345F',
                  fontSize: '12.5px',
                  fontWeight: 600,
                }}
              >
                EM
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
                <span style={{ color: '#fff', fontWeight: 500 }}>Elena Marchetti</span>
                <span style={{ fontSize: '12.5px' }}>Finance manager</span>
              </span>
            </div>
          </div>
        </aside>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header className="top">
            <button type="button" className="ic menu" aria-label="Open menu" onClick={vm.openNav}>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <path d="M3 6h14M3 10h14M3 14h14" />
              </svg>
            </button>
            <div className="srch">
              <input
                className="inp"
                type="search"
                aria-label="Search invoices and suppliers"
                placeholder={vm.ph}
                value={vm.q}
                onChange={vm.onQ}
                onFocus={vm.focQ}
                onBlur={vm.blurQ}
              />
              {vm.showHits && (
                <div
                  className="card"
                  style={{
                    position: 'absolute',
                    zIndex: 20,
                    top: '44px',
                    left: 0,
                    right: 0,
                    padding: '6px',
                    boxShadow: '0 16px 44px rgba(15,26,56,.16)',
                  }}
                >
                  {vm.hits.map((h, idx) => (
                    <button
                      key={h.id ?? idx}
                      type="button"
                      className="lrow"
                      style={{
                        border: 0,
                        borderRadius: '7px',
                        padding: '9px 11px',
                        gridTemplateColumns: 'minmax(0,1fr)',
                      }}
                      onClick={h.go}
                    >
                      <span className="md5 ell">{h.t}</span>
                      <span className="sub sm ell">{h.b}</span>
                    </button>
                  ))}
                  {vm.noHits && (
                    <p className="sub" style={{ padding: '12px' }}>
                      Nothing found. Search by supplier, invoice number or PO.
                    </p>
                  )}
                </div>
              )}
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span className="sub sm wide">Haldenbrook Group, 28 Dec 2026</span>
              <button type="button" className="btn pri" onClick={vm.toUpload}>
                Upload
              </button>
            </div>
          </header>
          <main className="main" ref={vm.mainRef}>
            {vm.loading && (
              <div className="scr" aria-busy="true" aria-label="Loading">
                <div className="sk" style={{ width: '190px', height: '28px' }} />
                <div className="card kpis">
                  {vm.k5.map((k, idx) => (
                    <div key={k.id ?? idx} className="kpi" style={{ gap: '10px' }}>
                      <div className="sk" style={{ width: '70%', height: '13px' }} />
                      <div className="sk" style={{ width: '50%', height: '26px' }} />
                    </div>
                  ))}
                </div>
                <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {vm.k6.map((k, idx) => (
                    <div key={k.id ?? idx} className="sk" style={{ height: '22px' }} />
                  ))}
                </div>
              </div>
            )}
            {vm.error && (
              <div className="card" role="alert">
                <StateMessage kind="error" onAction={vm.retry} />
              </div>
            )}
            {vm.blank && (
              <div className="card">
                <StateMessage
                  title="No invoices yet"
                  body="Upload your first invoice to see figures, checks and approvals here."
                  action="Upload invoices"
                  onAction={vm.toUpload}
                />
              </div>
            )}
            {vm.is.overview && <Overview vm={vm.ov} small={vm.small} />}

            {vm.is.upload && <Upload vm={vm.up} />}

            {vm.is.invoices && <Invoices vm={vm.li} />}
            {vm.is.detail && <InvoiceDetail vm={vm.dt} />}

            {vm.is.validation && <Validation vm={vm.va} />}

            {vm.is.approvals && <Approvals vm={vm.ap} />}
            {vm.is.suppliers && <Suppliers vm={vm.su} />}

            {vm.is.analytics && <Analytics vm={vm.an} small={vm.small} />}

            {vm.is.settings && <Settings vm={vm.se} />}
          </main>
        </div>
        <div
          aria-live="polite"
          style={{
            position: 'absolute',
            right: '20px',
            bottom: '20px',
            left: '20px',
            zIndex: 40,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '10px',
            pointerEvents: 'none',
          }}
        >
          {vm.toasts.map((t, idx) => (
            <div key={t.id ?? idx} className="toast" style={{ pointerEvents: 'auto' }}>
              <span className={t.cls} />
              <span style={{ flex: 1 }}>{t.msg}</span>
              {t.hasU && (
                <button type="button" onClick={t.un}>
                  Undo
                </button>
              )}
              <button type="button" aria-label="Dismiss" onClick={t.x}>
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <path d="M2 2l8 8M10 2l-8 8" />
                </svg>
              </button>
            </div>
          ))}
        </div>
        {vm.hasPv && (
          <div className="ov">
            <div
              className="dlg"
              role="dialog"
              aria-modal="true"
              aria-label="Invoice preview"
              tabIndex="-1"
              ref={vm.dlg}
              style={{ maxWidth: '660px', display: 'flex', flexDirection: 'column' }}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px 12px 22px' }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 className="ct2">{vm.pv.id}</h2>
                  <div className="sub sm ell">{vm.pv.file}</div>
                </div>
                <button type="button" className="btn" onClick={vm.pv.open}>
                  Open
                </button>
                <button
                  type="button"
                  className="ic"
                  data-first="1"
                  aria-label="Close preview"
                  onClick={vm.noP}
                >
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  >
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
              <div className="docbox" style={{ borderRadius: 0, maxHeight: 'none', flex: 1, minHeight: 0 }}>
                <div className="sheet">
                  <InvoiceDocument doc={vm.pv.doc} fs={vm.pv.fs} />
                </div>
              </div>
            </div>
          </div>
        )}
        {vm.hasModal && (
          <div className="ov">
            <div
              className="dlg"
              role="dialog"
              aria-modal="true"
              aria-labelledby="m-t"
              tabIndex="-1"
              ref={vm.dlg}
              style={{ maxWidth: '480px' }}
            >
              <div
                className="pad"
                style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '24px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <h2 id="m-t" style={{ fontSize: '18px', lineHeight: 1.3, fontWeight: 600 }}>
                    {vm.modal.title}
                  </h2>
                  <p className="sub" style={{ textWrap: 'pretty' }}>
                    {vm.modal.note}
                  </p>
                </div>
                <div
                  className="num"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0,1fr) auto',
                    gap: '2px 14px',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: '#F4F5FA',
                  }}
                >
                  <span className="md5">{vm.modal.sup}</span>
                  <span className="b">{vm.modal.total}</span>
                  <span className="sub sm" style={{ gridColumn: '1 / -1' }}>
                    {vm.modal.iban}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label htmlFor="m-x" className="md5">
                    {vm.modal.lab}
                  </label>
                  <textarea className="ta" id="m-x" data-first="1" value={vm.mText} onChange={vm.onM} />
                </div>
                {vm.modal.tick && (
                  <label
                    style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', cursor: 'pointer' }}
                  >
                    <input
                      type="checkbox"
                      checked={vm.modal.ticked}
                      onChange={vm.onT}
                      style={{
                        width: '18px',
                        height: '18px',
                        margin: '1px 0 0',
                        accentColor: '#4A4FD8',
                        flex: 'none',
                      }}
                    />
                    <span>I checked the amount and bank details against the original</span>
                  </label>
                )}
                {vm.mErr && (
                  <p role="alert" style={{ color: '#A32A1F' }}>
                    {vm.mErr}
                  </p>
                )}
                <div className="full" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn" onClick={vm.noM}>
                    Cancel
                  </button>
                  <button type="button" className={vm.modal.cls} disabled={vm.mBusy} onClick={vm.okM}>
                    {vm.modal.go}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}
