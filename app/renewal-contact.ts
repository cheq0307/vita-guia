// Contacto para pedir un enlace nuevo cuando uno venció o llegó a su límite.
// El cliente vuelve con el asesor que lo invitó; solo sin asesor (o sin un
// WhatsApp válido) se usa el número general del administrador.

export const GENERAL_WHATSAPP = '522462606527';
export const RENEWAL_MESSAGE = 'Hola, mi enlace de Vita Guía ya venció, ¿me puedes compartir uno nuevo?';

export type RenewalAdvisor = { name:string; contact:string } | null;
export type RenewalContact = { advisorName:string|null; href:string };

/** Convierte un contacto libre en un número de WhatsApp de México, o null si no lo parece. */
export function whatsappNumber(contact:string):string|null {
  if (/@/.test(contact)) return null;
  const digits = contact.replace(/\D/g, '');
  if (digits.length === 10) return '52' + digits;
  if (digits.length === 12 && digits.startsWith('52')) return digits;
  if (digits.length === 13 && digits.startsWith('521')) return '52' + digits.slice(3);
  return null;
}

export function whatsappHref(number:string, message = RENEWAL_MESSAGE) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Solo los enlaces vencidos o agotados ofrecen contacto: un enlace inexistente no tiene dueño conocido. */
export function renewalContact(status:string, advisor:RenewalAdvisor):RenewalContact|null {
  if (status !== 'expired' && status !== 'limit') return null;
  const number = advisor ? whatsappNumber(advisor.contact) : null;
  if (advisor && number) return { advisorName:advisor.name, href:whatsappHref(number) };
  return { advisorName:null, href:whatsappHref(GENERAL_WHATSAPP) };
}

export function renewalText(contact:RenewalContact) {
  return contact.advisorName
    ? `Pídele uno nuevo a ${contact.advisorName}.`
    : 'Escríbenos y te ayudamos con un enlace nuevo.';
}

const HTML_ESCAPES:Record<string,string> = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
export function escapeHtml(value:string) {
  return value.replace(/[&<>"']/g, c => HTML_ESCAPES[c]);
}
