import { InformationPage } from "@/components/information-page";
import { ButtonLink } from "@/components/ui";

export const metadata = { title: "About | Sahayak" };

export default function AboutPage() {
  return (
    <InformationPage title="About Sahayak">
      <p>Sahayak brings local home and maintenance services together so you can explore providers, compare service details, and find help for everyday needs.</p>
      <p>The current site is a preview with sample service listings and booking screens.</p>
      <ButtonLink href="/services">Explore services</ButtonLink>
    </InformationPage>
  );
}
