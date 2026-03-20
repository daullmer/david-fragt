import { Metadata } from "next";
import FavoritenClient from "./FavoritenClient";

export const metadata: Metadata = {
  title: "Meine Favoriten — David fragt",
};

export default function FavoritenPage() {
  return <FavoritenClient />;
}
