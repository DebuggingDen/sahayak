import { InformationPage } from "@/components/information-page";
import { ButtonLink } from "@/components/ui";

export const metadata = { title: "Help | Sahayak" };

export default function HelpPage() {
  return (
    <InformationPage title="Help">
      <h2 className="text-xl font-semibold text-slate-950">Finding a service</h2>
      <p>Open Services to browse listings. Select a service to review its provider, pricing, and details.</p>
      <h2 className="text-xl font-semibold text-slate-950">Booking a service</h2>
      <p>Choose Book on a service page to explore the booking flow. The current preview uses sample data; completing a preview does not confirm a real appointment.</p>
      <ButtonLink href="/contact">Contact information</ButtonLink>
    </InformationPage>
  );
}
