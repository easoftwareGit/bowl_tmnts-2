"use client";

import React, { useEffect, useState } from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { useRouter } from "next/navigation";
import type { ReportDocument } from "../getReportDocument";
import WaitModal from "@/components/modal/waitModal";
import { getRunTmntUrl } from "@/app/(private)/dataEntry/[tmntId]/runTmnt/runTmntUrl";
import "./reportOptions.css";

type Props = {
  tmntId: string;
  report: ReportDocument;
  /** How long to wait for the PDF to render before closing the wait modal. */
  loadTimeoutMs?: number;
};

const defaultLoadTimeoutMs = 30_000; // 30 seconds

/** Turns a report title into a safe file name, e.g. "Grid Scores.pdf". */
const toPdfFileName = (title: string): string => {
  const safe = title.replace(/[^a-zA-Z0-9 _-]/g, "").trim();
  return `${safe || "report"}.pdf`;
};

export default function ReportViewer({
  tmntId,
  report,
  loadTimeoutMs = defaultLoadTimeoutMs,
}: Props) {
  const router = useRouter();
  const [pdfLoading, setPdfLoading] = useState(true);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  // null until we know whether the browser can show a PDF inside the page.
  // navigator.pdfViewerEnabled is false when the browser is set to
  // "download PDFs" and on most phones; undefined in older browsers.
  const [canShowInline, setCanShowInline] = useState<boolean | null>(null);

  const runTmntUrl = getRunTmntUrl(tmntId);

  useEffect(() => {
    setCanShowInline(navigator.pdfViewerEnabled !== false);
  }, []);

  // If react-pdf fails, onRender never fires. Close the wait modal after
  // loadTimeoutMs so the user is never stuck behind it, and show a warning.
  useEffect(() => {
    if (!pdfLoading) return;
    const timer = setTimeout(() => {
      setPdfLoading(false);
      setLoadTimedOut(true);
    }, loadTimeoutMs);
    return () => clearTimeout(timer);
  }, [pdfLoading, loadTimeoutMs]);

  const reportDocument = React.cloneElement(report.document, {
    onRender: () => {
      setPdfLoading(false);
      setLoadTimedOut(false);
    },
  });

  return (
    <>
      <WaitModal show={pdfLoading} message="Loading report..." />

      <div className="report-viewer-width-900 mt-4">
        <button
          type="button"
          className="btn btn-primary mb-3"
          onClick={() => router.push(runTmntUrl)}
        >
          Back to Run Tournament
        </button>

        <h2>{report.title}</h2>

        {loadTimedOut && (
          <div className="alert alert-warning" role="alert">
            The report is taking longer than expected to load. It may still
            appear below, or you can go back and try again.
          </div>
        )}

        {canShowInline === true && (
          <PDFViewer style={{ width: "100%", height: "800px" }}>
            {reportDocument}
          </PDFViewer>
        )}

        {canShowInline === false && (
          <div className="alert alert-info" role="status">
            <p>
              Your browser is set to download PDF files instead of showing
              them on the page. Use the button below to download the report.
            </p>
            <PDFDownloadLink
              document={reportDocument}
              fileName={toPdfFileName(report.title)}
              className="btn btn-primary"
            >
              {({ loading }) =>
                loading ? "Building report..." : "Download report"
              }
            </PDFDownloadLink>
          </div>
        )}
      </div>
    </>
  );
}

// "use client";

// import React, { useEffect, useState } from "react";
// import { PDFViewer } from "@react-pdf/renderer";
// import { useRouter } from "next/navigation";
// import type { ReportDocument } from "../getReportDocument";
// import WaitModal from "@/components/modal/waitModal";
// import { getRunTmntUrl } from "@/app/(private)/dataEntry/[tmntId]/runTmnt/runTmntUrl";
// import "./reportOptions.css";

// type Props = {
//   tmntId: string;
//   report: ReportDocument;
//   /** How long to wait for the PDF to render before closing the wait modal. */
//   loadTimeoutMs?: number;
// };

// const defaultLoadTimeoutMs = 30_000; // 30 seconds

// export default function ReportViewer({
//   tmntId,
//   report,
//   loadTimeoutMs = defaultLoadTimeoutMs,
// }: Props) {
//   const router = useRouter();
//   const [pdfLoading, setPdfLoading] = useState(true);
//   const [loadTimedOut, setLoadTimedOut] = useState(false);

//   const runTmntUrl = getRunTmntUrl(tmntId);

//   // If react-pdf fails, onRender never fires. Close the wait modal after
//   // loadTimeoutMs so the user is never stuck behind it, and show a warning.
//   useEffect(() => {
//     if (!pdfLoading) return;
//     const timer = setTimeout(() => {
//       setPdfLoading(false);
//       setLoadTimedOut(true);
//     }, loadTimeoutMs);
//     return () => clearTimeout(timer);
//   }, [pdfLoading, loadTimeoutMs]);

//   const reportDocument = React.cloneElement(report.document, {
//     onRender: () => {
//       setPdfLoading(false);
//       setLoadTimedOut(false);
//     },
//   });

//   return (
//     <>
//       <WaitModal show={pdfLoading} message="Loading report..." />

//       <div className="report-viewer-width-900 mt-4">
//         <button
//           type="button"
//           className="btn btn-primary mb-3"
//           onClick={() => router.push(runTmntUrl)}
//         >
//           Back to Run Tournament
//         </button>

//         <h2>{report.title}</h2>

//         {loadTimedOut && (
//           <div className="alert alert-warning" role="alert">
//             The report is taking longer than expected to load. It may still
//             appear below, or you can go back and try again.
//           </div>
//         )}

//         <PDFViewer style={{ width: "100%", height: "800px" }}>
//           {reportDocument}
//         </PDFViewer>
//       </div>
//     </>
//   );
// }