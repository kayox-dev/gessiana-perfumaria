export const store = { name: "Gessiana", whatsapp: "5588993350391" };
export function whatsappLink(message) {
  return (
    "https://wa.me/" + store.whatsapp + "?text=" + encodeURIComponent(message)
  );
}
