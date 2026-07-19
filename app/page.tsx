// The root route ("/"). Its only job now is to send visitors to the right
// place: logged-in owners go straight to their dashboard, everyone else
// goes to the login page. No marketing content yet — that's a later step,
// once the product itself is further along (this mirrors how ClientDesk's
// landing page came after the core app + auth were working).

import { redirect } from "next/navigation";
import { createClient } from "./lib/supabase/server";

export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/dashboard" : "/login");
}
