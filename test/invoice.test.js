'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// Persisted order lines carry HSN but not gstRate; keep the absent rate explicit
// here so both calculations exercise the HSN slab fallback.
function item(name, price, qty, hsn) {
  return { name, price, qty, hsn, gstRate: undefined };
}

function assertCase(order, expectedInvoice, expectedPricing) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const pricingFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map(({ gstPercent, lineTax }) => ({ gstPercent, lineTax }))
    },
    expectedInvoice
  );
  assert.deepEqual(
    {
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      tax: pricingFigures.tax,
      total: pricingFigures.total
    },
    expectedPricing
  );
}

test('CURRENT BEHAVIOUR: order #1001 invoice uses checkout 5% and 12% HSN slabs', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      item('Rice', 600, 1, '1006'),
      item('Ghee', 400, 1, '0405')
    ]
  };

  assertCase(order,
    {
      subtotal: 1000,
      discount: 0,
      tax: 78,
      cgst: 39,
      sgst: 39,
      total: 1078,
      rows: [{ gstPercent: 5, lineTax: 30 }, { gstPercent: 12, lineTax: 48 }]
    },
    { subtotal: 1000, discount: 0, tax: 78, total: 1078 }
  );
});

test('CURRENT BEHAVIOUR: order #1002 invoice uses checkout SAVE10 discount before GST', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [item('Rice', 1000, 1, '1006')]
  };

  assertCase(order,
    {
      subtotal: 1000,
      discount: 100,
      tax: 45,
      cgst: 22.5,
      sgst: 22.5,
      total: 945,
      rows: [{ gstPercent: 5, lineTax: 45 }]
    },
    { subtotal: 1000, discount: 100, tax: 45, total: 945 }
  );
});

test('CURRENT BEHAVIOUR: order #1004 invoice honors the SAVE10 ₹150 cap on ₹2,240', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      item('Tea', 1120, 1, '0902'),
      item('Coffee', 1120, 1, '0901')
    ]
  };

  assertCase(order,
    {
      subtotal: 2240,
      discount: 150,
      tax: 376.2,
      cgst: 188.1,
      sgst: 188.1,
      total: 2466.2,
      rows: [{ gstPercent: 18, lineTax: 188.1 }, { gstPercent: 18, lineTax: 188.1 }]
    },
    { subtotal: 2240, discount: 150, tax: 376.2, total: 2466.2 }
  );
});

test('CURRENT BEHAVIOUR: order #1008 all-18% lines match between invoice and checkout without a coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [item('Tea', 500, 1, '0902'), item('Coffee', 500, 1, '0901')]
  };

  assertCase(order,
    {
      subtotal: 1000,
      discount: 0,
      tax: 180,
      cgst: 90,
      sgst: 90,
      total: 1180,
      rows: [{ gstPercent: 18, lineTax: 90 }, { gstPercent: 18, lineTax: 90 }]
    },
    { subtotal: 1000, discount: 0, tax: 180, total: 1180 }
  );
});

test('invoice matches checkout HSN slabs and applies capped coupon discount before GST', () => {
  const order = {
    id: 1010,
    coupon: 'SAVE10',
    items: [
      item('Rice', 1120, 1, '1006'),
      item('Ghee', 1120, 1, '0405')
    ]
  };
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    {
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total,
      rows: figures.rows.map(({ gstPercent, lineTax }) => ({ gstPercent, lineTax }))
    },
    {
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      tax: checkout.tax,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      total: checkout.total,
      rows: [
        { gstPercent: 5, lineTax: 52.25 },
        { gstPercent: 12, lineTax: 125.4 }
      ]
    }
  );
});
