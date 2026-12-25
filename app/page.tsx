import { redirect } from "next/navigation";

// The landing page moves here from docs/design/v7 later.
export default function Home() {
  redirect("/problems");
}
