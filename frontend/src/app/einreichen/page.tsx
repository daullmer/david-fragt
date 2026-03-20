import { Metadata } from "next";
import EinreichenClient from "./EinreichenClient";

export const metadata: Metadata = {
  title: "Frage einreichen — David fragt",
};

export default function EinreichenPage() {
  return <EinreichenClient />;
}
