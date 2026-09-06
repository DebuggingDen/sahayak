import { InformationPage } from "@/components/information-page";
import { ButtonLink } from "@/components/ui";

export const metadata = { title: "Contact | Sahayak" };

export default function ContactPage() {
  return (
    <InformationPage title="Contact">
      <p>Support contact details are not yet available for this preview.</p>
      <p>For guidance on browsing services and using the booking screens, visit our Help page.</p>
      <ButtonLink href="/help">Visit Help</ButtonLink>
    </InformationPage>
  );
}
