import { ButtonLink } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";

export function NotFoundPage() {
  return (
    <div className="min-h-[80vh]">
      <PageIntro title="We could not find that page">
        <p>It may have sold through or moved.</p>
        <ButtonLink to="/shop" className="mt-6">
          Shop all clothing
        </ButtonLink>
      </PageIntro>
    </div>
  );
}
