export const WHATSAPP_NUMBER = "233537537908";
export const WHATSAPP_DISPLAY = "0537537908";
export const sampleFinishingPieces = [
  { name: "The Aurelia Hoops", category: "Jewelry", description: "A sculptural hoop concept for an effortless finishing touch.", art: "hoops" },
  { name: "The Celeste Pendant", category: "Jewelry", description: "A delicate pendant concept for everyday layering.", art: "pendant" },
  { name: "The Siena Mini Bag", category: "Accessories", description: "A compact handbag concept to complement your favourite look.", art: "bag" },
  { name: "The Mira Silk Scarf", category: "Accessories", description: "A softly draped scarf concept with a timeless feel.", art: "scarf" },
] as const;
export function sampleEnquiryMessage(name: string): string {
  return `Hello House of Venora! I like the sample concept "${name}" shown on your website. I understand this is not confirmed stock. Please share similar available pieces, real photos and confirmed prices. Thank you!`;
}
export function updatesMessage(name: string): string {
  if (!name.trim()) throw new Error("Please enter your name.");
  return `Hello House of Venora! My name is ${name.trim()}. I'd like to receive style updates and new arrivals on WhatsApp. Please let me know how to join.`;
}
export type Product = { id: number; name: string; category: string; price: number; tag: string };
export type BagLine = { productId: number; qty: number; size: string };
export type ReservationDetails = { name: string; fulfilment: "Delivery" | "Pickup"; location: string; notes: string };
export const products: Product[] = [
  { id: 1, name: "The Amara Blouse", category: "Tops", price: 220, tag: "Bestseller" },
  { id: 2, name: "The Sienna Midi Dress", category: "Dresses", price: 380, tag: "New in" },
  { id: 3, name: "The Nia Co-ord Top", category: "Tops", price: 195, tag: "New in" },
  { id: 4, name: "The Aster Evening Dress", category: "Dresses", price: 450, tag: "Limited" },
  { id: 5, name: "The Everyday Wide-Leg", category: "Bottoms", price: 260, tag: "" },
  { id: 6, name: "The Muse Tailored Jacket", category: "Jackets", price: 420, tag: "New in" },
  { id: 7, name: "The Solace Knit Top", category: "Tops", price: 180, tag: "" },
  { id: 8, name: "The Elara Statement Dress", category: "Dresses", price: 520, tag: "Editor's pick" },
];
export const money = (value: number) => `GH₵${value.toFixed(2)}`;
export function subtotal(bag: BagLine[]): number {
  return bag.reduce((sum, line) => sum + (products.find(p => p.id === line.productId)?.price ?? 0) * line.qty, 0);
}
export function addToBag(bag: BagLine[], productId: number): BagLine[] {
  if (!products.some(p => p.id === productId)) return bag;
  const existing = bag.find(line => line.productId === productId);
  return existing ? bag.map(line => line.productId === productId ? { ...line, qty: Math.min(99, line.qty + 1) } : line) : [...bag, { productId, qty: 1, size: "" }];
}
export function filterProducts(category: string, query: string, sort: string, maxPrice?: number): Product[] {
  const result = products.filter(p => (category === "All" || p.category === category) && p.name.toLowerCase().includes(query.trim().toLowerCase()) && (maxPrice === undefined || p.price <= maxPrice));
  if (sort === "low") result.sort((a, b) => a.price - b.price);
  if (sort === "high") result.sort((a, b) => b.price - a.price);
  return result;
}
export function reservationError(bag: BagLine[], details: ReservationDetails): string | null {
  if (!bag.length) return "Add a piece to your bag first.";
  if (bag.some(l => !products.some(p => p.id === l.productId) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99)) return "Please check the quantities in your bag.";
  if (bag.some(l => !l.size.trim())) return "Please enter a requested size for every piece.";
  if (!details.name.trim()) return "Please enter your name.";
  if (details.fulfilment === "Delivery" && !details.location.trim()) return "Please enter your delivery area or address.";
  return null;
}
export function reservationMessage(bag: BagLine[], details: ReservationDetails): string {
  const error = reservationError(bag, details);
  if (error) throw new Error(error);
  const lines = bag.map(line => {
    const p = products.find(p => p.id === line.productId);
    if (!p) throw new Error("Unknown product");
    return `• ${p.name} | Requested size: ${line.size.trim()} | Qty: ${line.qty} | ${money(p.price * line.qty)}`;
  });
  return ["Hello House of Venora! I'd like to reserve these pieces:", "", ...lines, "", `Subtotal: ${money(subtotal(bag))}`, `Name: ${details.name.trim()}`, `Fulfilment: ${details.fulfilment}`, ...(details.fulfilment === "Delivery" ? [`Delivery area/address: ${details.location.trim()}`] : []), ...(details.notes.trim() ? [`Notes: ${details.notes.trim()}`] : []), "", "Please confirm availability, sizes, delivery/pickup arrangements and the final total. Thank you!"].join("\n");
}
export const whatsappUrl = (message: string): string => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
