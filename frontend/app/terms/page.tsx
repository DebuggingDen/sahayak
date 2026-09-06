import { InformationPage } from "@/components/information-page";

export const metadata = { title: "Terms | Sahayak" };

export default function TermsPage() {
  return (
    <InformationPage title="Terms">
      <p>This site currently demonstrates the Sahayak service marketplace with sample listings and booking screens.</p>
      <p>Published terms of service are not yet available. Sample prices, availability, and bookings should not be treated as confirmed service offers or appointments.</p>
    </InformationPage>
  );
}
