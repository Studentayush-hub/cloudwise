import "./globals.css";

export const metadata = {
  title: "CloudWise | Cloud Architecture",
  description: "Smart cloud architecture and cost optimization platform.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
