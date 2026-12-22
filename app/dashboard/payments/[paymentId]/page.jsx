import PaymentDetailsPage from "@/components/dashboard/pages/admin/payments/PaymentDetailsPage";

export const metadata = {
  title: "Payment Details",
  description: "Zannat PTY LTD - Joining Fee Payment Verification",
};

export default async function Page({ params }) {
  const { paymentId } = await params;
  return <PaymentDetailsPage paymentId={paymentId} />;
}
