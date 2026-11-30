import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

type Props = {
  reportId?: string | null;
  onRender?: () => void;
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  error: {
    fontSize: 14,
    color: "red",
  },
});

/**
 * Converts the report id into text that is always visible in the message:
 * an empty string prints as "", null as null, and undefined as undefined.
 */
const getDisplayId = (reportId: string | null | undefined): string => {
  if (reportId === null) return "null";
  if (reportId === undefined) return "undefined";
  if (reportId === "") return '""';
  return reportId;
};

export default function ReportNotFound({ reportId, onRender }: Props) {
  return (
    <Document title="Report Not Found" onRender={onRender}>
      <Page size="LETTER" style={styles.page}>
        <View>
          <Text style={styles.title}>Report Not Found</Text>

          <Text style={styles.error}>
            Unknown report id: {getDisplayId(reportId)}
          </Text>
        </View>
      </Page>
    </Document>
  );
}