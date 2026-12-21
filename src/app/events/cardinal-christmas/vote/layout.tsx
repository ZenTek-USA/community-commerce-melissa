import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cardinal Christmas Voting",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function CardinalChristmasVoteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
