import ReportDataContainer from "../components/ReportDataContainer";

type Props = {
  // Next.js 15: route params are passed as a Promise
  params: Promise<{ tmntId: string; reportId: string }>;
};

/**
 * Page for /reports/[tmntId]/[reportId].
 *
 * A server component: it reads the ids from the URL and hands them to
 * ReportDataContainer, a client component. An unknown reportId still renders,
 * and shows the "Report Not Found" PDF.
 *
 * @param props.params - the tmntId and reportId from the URL
 * @returns the report for this tournament and report id
 */
export default async function ReportPage({ params }: Props) {
  const { tmntId, reportId } = await params;

  return <ReportDataContainer tmntId={tmntId} reportId={reportId} />;
}