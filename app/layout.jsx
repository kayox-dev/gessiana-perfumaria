import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./style.css";
export const metadata = {
  title: { default: "Gessiana — Perfumaria & Beleza", template: "%s | Gessiana" },
  description:
    "Explore na Gessiana perfumes, maquiagem e cuidados de Natura, O Boticário, Eudora e O.U.i. Monte sua sacola e consulte a disponibilidade pelo WhatsApp.",
};
export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
