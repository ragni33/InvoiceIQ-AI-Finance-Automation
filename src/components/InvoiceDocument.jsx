import { Component } from 'react';

const L = {
  de: [
    'Rechnung',
    'Rechnung an',
    'Rechnungsnr.',
    'Datum',
    'Fällig am',
    'Beschreibung',
    'Menge',
    'Einzelpreis',
    'Betrag',
    'Nettobetrag',
    'USt.',
    'Gesamtbetrag',
    'USt-IdNr.',
  ],
  fr: [
    'Facture',
    'Facturé à',
    'N° de facture',
    'Date',
    'Échéance',
    'Désignation',
    'Qté',
    'Prix unit.',
    'Montant',
    'Total HT',
    'TVA',
    'Total TTC',
    'N° TVA',
  ],
  it: [
    'Fattura',
    'Spett.le',
    'Fattura n.',
    'Data',
    'Scadenza',
    'Descrizione',
    'Q.tà',
    'Prezzo unit.',
    'Importo',
    'Imponibile',
    'IVA',
    'Totale',
    'P. IVA',
  ],
  en: [
    'Invoice',
    'Bill to',
    'Invoice no.',
    'Date',
    'Due date',
    'Description',
    'Qty',
    'Unit price',
    'Amount',
    'Subtotal',
    'VAT',
    'Total',
    'VAT no.',
  ],
  nl: [
    'Factuur',
    'Factuur aan',
    'Factuurnr.',
    'Datum',
    'Vervaldatum',
    'Omschrijving',
    'Aantal',
    'Prijs',
    'Bedrag',
    'Subtotaal',
    'Btw',
    'Totaal',
    'Btw-nr.',
  ],
  es: [
    'Factura',
    'Facturar a',
    'N.º factura',
    'Fecha',
    'Vencimiento',
    'Concepto',
    'Cant.',
    'Precio',
    'Importe',
    'Base imponible',
    'IVA',
    'Total',
    'NIF-IVA',
  ],
  fi: [
    'Lasku',
    'Laskutusosoite',
    'Laskun nro',
    'Päivämäärä',
    'Eräpäivä',
    'Kuvaus',
    'Määrä',
    'À-hinta',
    'Summa',
    'Veroton',
    'ALV',
    'Yhteensä',
    'ALV-tunnus',
  ],
  pt: [
    'Fatura',
    'Faturar a',
    'Fatura n.º',
    'Data',
    'Vencimento',
    'Descrição',
    'Qtd.',
    'Preço unit.',
    'Valor',
    'Subtotal',
    'IVA',
    'Total',
    'NIF',
  ],
};
const LOC = {
  de: 'de-DE',
  fr: 'fr-FR',
  it: 'it-IT',
  en: 'en-IE',
  nl: 'nl-NL',
  es: 'es-ES',
  fi: 'fi-FI',
  pt: 'pt-PT',
};
const SAMPLE = {
  lang: 'de',
  supplier: 'Nordhafen Logistik GmbH',
  addr: 'Kaistraße 14, 20457 Hamburg',
  mark: 'N',
  ink: '#17456B',
  shape: '50%',
  buyer: 'Haldenbrook Deutschland GmbH',
  baddr: 'Lindenallee 8, 50668 Köln',
  number: 'NL-2026-04417',
  date: '2026-12-11',
  due: '2027-01-10',
  po: 'PO-7718',
  lines: [
    { desc: 'Stückgutfracht Hamburg – München', qty: 6, unit: 412.5 },
    { desc: 'Zollabfertigung', qty: 2, unit: 185 },
    { desc: 'Treibstoffzuschlag 8 %', qty: 1, unit: 198 },
  ],
  net: 3043,
  rate: 19,
  tax: 578.17,
  total: 3621.17,
  vatId: 'DE 293 847 561',
  iban: 'DE12 2005 •••• 4471 03',
};
export default class InvoiceDocument extends Component {
  renderVals() {
    const o = this.props.doc ?? SAMPLE,
      k = L[o.lang] || L.en,
      loc = LOC[o.lang] || 'en-IE',
      foc = this.props.focus ?? '';
    const m = (v) =>
      Number(v).toLocaleString(loc, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 3,
        useGrouping: 'always',
      });
    const e = (v) => (o.lang === 'en' ? '€' + m(v) : m(v) + ' €');
    const dt = (s) => {
      if (!s) return '';
      const [y, mo, d] = s.split('-');
      return o.lang === 'de'
        ? d + '.' + mo + '.' + y
        : o.lang === 'nl'
          ? d + '-' + mo + '-' + y
          : o.lang === 'fi'
            ? +d + '.' + +mo + '.' + y
            : d + '/' + mo + '/' + y;
    };
    const hl = {};
    ['supplier', 'number', 'date', 'due', 'po', 'lines', 'net', 'tax', 'total', 'vatId', 'iban'].forEach(
      (f) => {
        hl[f] =
          f === foc || (foc === 'rate' && f === 'tax')
            ? { background: '#E4E5FB', boxShadow: '0 0 0 .3em #E4E5FB', borderRadius: '.2em' }
            : {};
      },
    );
    return {
      fs: this.props.fs ?? 11,
      hl,
      l: {
        inv: k[0],
        to: k[1],
        no: k[2],
        date: k[3],
        due: k[4],
        desc: k[5],
        qty: k[6],
        unit: k[7],
        amt: k[8],
        net: k[9],
        vat: k[10],
        total: k[11],
        vatid: k[12],
      },
      d: {
        ...o,
        smudge: o.smudge ? { filter: 'blur(.22em)' } : {},
        date: dt(o.date),
        due: dt(o.due),
        net: e(o.net),
        tax: e(o.tax),
        total: e(o.total),
        rate: String(o.rate).replace('.', o.lang === 'en' ? '.' : ','),
        lines: o.lines.map((r) => ({
          desc: r.desc,
          qty: Number(r.qty).toLocaleString(loc),
          unit: m(r.unit),
          amt: m(Math.round(r.qty * r.unit * 100) / 100),
        })),
      },
    };
  }
  render() {
    const vm = this.renderVals();
    return (
      <div
        style={{
          fontFamily: 'Geist, system-ui, sans-serif',
          fontSize: `${vm.fs}px`,
          lineHeight: 1.45,
          width: '46em',
          minHeight: '63em',
          boxSizing: 'border-box',
          padding: '3.4em 3.4em 2.6em',
          background: '#fff',
          color: '#1c2233',
          display: 'flex',
          flexDirection: 'column',
          gap: '2.6em',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <div
          style={{ display: 'flex', justifyContent: 'space-between', gap: '2em', alignItems: 'flex-start' }}
        >
          <div style={{ display: 'flex', gap: '1em', alignItems: 'center', ...vm.hl.supplier }}>
            <span
              aria-hidden="true"
              style={{
                width: '3em',
                height: '3em',
                borderRadius: vm.d.shape,
                background: vm.d.ink,
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 600,
              }}
            >
              <span style={{ fontSize: '1.3em' }}>{vm.d.mark}</span>
            </span>
            <div>
              <div style={{ fontSize: '1.25em', fontWeight: 600 }}>{vm.d.supplier}</div>
              <div style={{ color: '#555d70' }}>{vm.d.addr}</div>
            </div>
          </div>
          <div style={{ fontSize: '1.9em', fontWeight: 500, color: vm.d.ink }}>{vm.l.inv}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '2em' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.2em' }}>
            <span style={{ color: '#555d70' }}>{vm.l.to}</span>
            <span style={{ fontWeight: 600 }}>{vm.d.buyer}</span>
            <span>{vm.d.baddr}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto auto',
              gap: '.25em 1.4em',
              alignContent: 'start',
            }}
          >
            <span style={{ color: '#555d70' }}>{vm.l.no}</span>
            <span style={{ textAlign: 'right', fontWeight: 600, ...vm.hl.number }}>{vm.d.number}</span>
            <span style={{ color: '#555d70' }}>{vm.l.date}</span>
            <span style={{ textAlign: 'right', ...vm.hl.date }}>{vm.d.date}</span>
            {vm.d.due && (
              <>
                <span style={{ color: '#555d70' }}>{vm.l.due}</span>
                <span style={{ textAlign: 'right', ...vm.hl.due }}>{vm.d.due}</span>
              </>
            )}
            {vm.d.po && (
              <>
                <span style={{ color: '#555d70' }}>PO</span>
                <span style={{ textAlign: 'right', ...vm.hl.po }}>{vm.d.po}</span>
              </>
            )}
          </div>
        </div>
        <div style={{ ...vm.hl.lines }}>
          <table className="idoc">
            <thead>
              <tr>
                <th scope="col" style={{ width: '50%' }}>
                  {vm.l.desc}
                </th>
                <th scope="col" className="r" style={{ width: '14%' }}>
                  {vm.l.qty}
                </th>
                <th scope="col" className="r" style={{ width: '18%' }}>
                  {vm.l.unit}
                </th>
                <th scope="col" className="r" style={{ width: '18%' }}>
                  {vm.l.amt}
                </th>
              </tr>
            </thead>
            <tbody>
              {vm.d.lines.map((r, idx) => (
                <tr key={r.id ?? idx}>
                  <td>{r.desc}</td>
                  <td className="r">{r.qty}</td>
                  <td className="r">{r.unit}</td>
                  <td className="r">{r.amt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          style={{
            alignSelf: 'flex-end',
            width: '21em',
            display: 'flex',
            flexDirection: 'column',
            gap: '.5em',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', ...vm.hl.net }}>
            <span>{vm.l.net}</span>
            <span>{vm.d.net}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...vm.hl.tax }}>
            <span>
              {vm.l.vat} {vm.d.rate} %
            </span>
            <span>{vm.d.tax}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '.6em',
              borderTop: '1px solid #1c2233',
              fontWeight: 600,
            }}
          >
            <span style={{ fontSize: '1.15em' }}>{vm.l.total}</span>
            <span style={{ fontSize: '1.15em', ...vm.hl.total }}>{vm.d.total}</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '1em 2em',
            paddingTop: '1.2em',
            borderTop: '1px solid #e3e5ea',
            color: '#555d70',
          }}
        >
          <span>
            {vm.l.vatid}{' '}
            <span style={{ color: '#1c2233', ...vm.d.smudge, ...vm.hl.vatId }}>{vm.d.vatId}</span>
          </span>
          <span>
            IBAN <span style={{ color: '#1c2233', ...vm.hl.iban }}>{vm.d.iban}</span>
          </span>
          <span>Specimen: fictional company</span>
        </div>
      </div>
    );
  }
}
