import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GENERAL_WHATSAPP, RENEWAL_MESSAGE, escapeHtml, renewalContact, renewalText, whatsappNumber } from '../app/renewal-contact.ts';

test('normaliza contactos de WhatsApp de México y rechaza correos', () => {
  assert.equal(whatsappNumber('246 260 6527'), '522462606527');
  assert.equal(whatsappNumber('+52 1 246 260 6527'), '522462606527');
  assert.equal(whatsappNumber('52 2462606527'), '522462606527');
  assert.equal(whatsappNumber('maria@example.com'), null);
  assert.equal(whatsappNumber('12345'), null);
  assert.equal(whatsappNumber(''), null);
});

test('un enlace vencido o agotado regresa al cliente con su asesor', () => {
  for (const status of ['expired', 'limit']) {
    const contact = renewalContact(status, { name:'Ana', contact:'246 111 2233' });
    assert.equal(contact.advisorName, 'Ana');
    assert.ok(contact.href.startsWith('https://wa.me/522461112233?text='));
    assert.equal(decodeURIComponent(contact.href.split('text=')[1]), RENEWAL_MESSAGE);
    assert.equal(renewalText(contact), 'Pídele uno nuevo a Ana.');
  }
});

test('sin asesor o sin WhatsApp válido se usa el número general', () => {
  for (const advisor of [null, { name:'Luis', contact:'luis@example.com' }]) {
    const contact = renewalContact('expired', advisor);
    assert.equal(contact.advisorName, null);
    assert.ok(contact.href.startsWith(`https://wa.me/${GENERAL_WHATSAPP}?text=`));
  }
});

test('enlaces inexistentes o desactivados no ofrecen contacto', () => {
  assert.equal(renewalContact('missing', { name:'Ana', contact:'2461112233' }), null);
  assert.equal(renewalContact('revoked', { name:'Ana', contact:'2461112233' }), null);
});

test('el nombre del asesor se escapa en la página HTML', () => {
  const text = renewalText(renewalContact('limit', { name:'<script>x</script>', contact:'2461112233' }));
  assert.equal(escapeHtml(text), 'Pídele uno nuevo a &lt;script&gt;x&lt;/script&gt;.');
});
