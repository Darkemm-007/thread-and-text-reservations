import { describe, expect, it } from 'vitest';
import { addToBag, filterProducts, subtotal, reservationMessage, reservationError, whatsappUrl, sampleFinishingPieces, sampleEnquiryMessage, updatesMessage, type BagLine, type ReservationDetails } from '@/lib/venora';
const details: ReservationDetails = { name: 'Ama', fulfilment: 'Delivery', location: 'Accra', notes: 'Please confirm the colour.' };
const bag: BagLine[] = [{ productId: 1, qty: 2, size: 'M' }, { productId: 2, qty: 1, size: 'UK 12' }];
describe('Clothing reservations', () => {
  it('requests real stock for every fictional sample without claiming a reservation', () => {
    for (const piece of sampleFinishingPieces) {
      const message = sampleEnquiryMessage(piece.name);
      expect(message).toContain(piece.name);
      expect(message).toContain('not confirmed stock');
      expect(message).toContain('confirmed prices');
      expect(new URL(whatsappUrl(message)).pathname).toBe('/233537537908');
    }
  });
  it('requires a real name for the WhatsApp updates request', () => {
    expect(() => updatesMessage('   ')).toThrow('Please enter your name.');
    expect(updatesMessage(' Ama ')).toContain('My name is Ama.');
    expect(updatesMessage('Ama')).toContain('Please let me know how to join.');
  });
  it('sends to the supplied Ghana WhatsApp number with an encoded reservation', () => {
    const message = reservationMessage(bag, details);
    const url = new URL(whatsappUrl(message));
    expect(url.hostname).toBe('wa.me');
    expect(url.pathname).toBe('/233537537908');
    expect(url.searchParams.get('text')).toBe(message);
    expect(message).toContain('The Amara Blouse | Requested size: M | Qty: 2 | GH₵440.00');
    expect(message).toContain('The Sienna Midi Dress | Requested size: UK 12 | Qty: 1 | GH₵380.00');
    expect(message).toContain('Subtotal: GH₵820.00');
    expect(message).toContain('Name: Ama');
    expect(message).toContain('Delivery area/address: Accra');
    expect(message).toContain('Please confirm availability');
  });
  it('computes quantities in the subtotal', () => { expect(subtotal(bag)).toBe(820); });
  it('combines repeated adds without losing the requested size', () => { expect(addToBag(bag, 1)).toEqual([{ productId: 1, qty: 3, size: 'M' }, bag[1]]); });
  it('does not create a reservation for an empty bag', () => { expect(() => reservationMessage([], details)).toThrow('Add a piece'); });
  it('requires a size for every requested piece', () => { expect(reservationError([{ productId: 1, qty: 1, size: ' ' }], details)).toBe('Please enter a requested size for every piece.'); });
  it('requires the customer name', () => { expect(reservationError(bag, { ...details, name: ' ' })).toBe('Please enter your name.'); });
  it('requires an address for delivery, but not pickup', () => {
    expect(reservationError(bag, { ...details, location: ' ' })).toBe('Please enter your delivery area or address.');
    expect(reservationError(bag, { ...details, fulfilment: 'Pickup', location: '' })).toBeNull();
    expect(reservationMessage(bag, { ...details, fulfilment: 'Pickup' })).not.toContain('Delivery area/address:');
  });
  it('rejects invalid quantities', () => { expect(reservationError([{ productId: 1, qty: 0, size: 'M' }], details)).toBe('Please check the quantities in your bag.'); });
  it('combines search, categories, maximum price and sorting', () => {
    expect(filterProducts('Tops', ' the ', 'low', 220).map(p => p.price)).toEqual([180, 195, 220]);
    expect(filterProducts('Dresses', 'aster', 'high').map(p => p.id)).toEqual([4]);
  });
});
