import BrokerReviewDetailsPage from "@/components/dashboard/pages/admin/broker-reviews/BrokerReviewDetailsPage";

export const metadata = {
  title: "Broker Review Details",
  description: "Zannat PTY LTD - Review Broker Application",
};

export default async function Page({ params }) {
  const { brokerId } = await params;
  return <BrokerReviewDetailsPage brokerId={brokerId} />;
}
