import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { registerFonts } from "./fonts";
import type { LeverageMap } from "@/lib/schema";

registerFonts();

// Design tokens shared with the web UI (src/app/globals.css)
const T = {
  bg: "#FAFAF7",
  text: "#111111",
  accent: "#A86A2C",
  rule: "#D6D2C7",
  muted: "#6B6760",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: T.bg,
    paddingHorizontal: 56,
    paddingVertical: 52,
    fontFamily: "SourceSerif4",
    color: T.text,
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 9,
    color: T.muted,
    marginBottom: 20,
    fontFamily: "SourceSerif4",
  },
  rule: {
    borderBottomWidth: 0.5,
    borderBottomColor: T.rule,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 8,
    color: T.muted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
    fontFamily: "SourceSerif4",
  },
  leverageItem: {
    marginBottom: 10,
  },
  itemTitle: {
    fontSize: 10.5,
    fontWeight: 600,
    marginBottom: 2,
  },
  itemBody: {
    fontSize: 9.5,
    lineHeight: 1.45,
    color: "#222222",
  },
  itemMeta: {
    fontSize: 8.5,
    color: T.muted,
    marginTop: 2,
  },
  rankBadge: {
    fontSize: 8,
    color: T.muted,
    marginRight: 4,
  },
  doNotTitle: {
    fontSize: 10.5,
    fontWeight: 600,
    color: T.accent,
    marginBottom: 2,
  },
  pilotItem: {
    marginBottom: 4,
  },
  pilotLabel: {
    fontSize: 8,
    color: T.muted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  pilotText: {
    fontSize: 9.5,
    lineHeight: 1.4,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 56,
    right: 56,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 7.5,
    color: T.muted,
    fontFamily: "SourceSerif4",
  },
  lowSignalBox: {
    backgroundColor: "#F0EDE8",
    borderRadius: 3,
    padding: 10,
    marginBottom: 14,
  },
  lowSignalText: {
    fontSize: 9.5,
    color: T.muted,
    lineHeight: 1.4,
  },
});

interface Props {
  map: LeverageMap;
  runId: string;
  modelId: string;
  date: string;
}

export function LeverageMapDocument({ map, runId, modelId, date }: Props) {
  return (
    <Document
      title="Bottleneck Radar — Leverage Map"
      author="Bottleneck Radar"
      subject="AI Leverage Map"
      keywords="AI, leverage, operations"
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <Text style={styles.title}>Bottleneck Radar</Text>
        <Text style={styles.subtitle}>
          Where AI would actually move the needle · {date}
        </Text>
        <View style={styles.rule} />

        {/* Low-signal notice */}
        {map.lowSignalInput && map.lowSignalMessage && (
          <View style={styles.lowSignalBox}>
            <Text style={styles.lowSignalText}>
              <Text style={{ fontWeight: 600 }}>Low-signal input: </Text>
              {map.lowSignalMessage}
            </Text>
          </View>
        )}

        {/* Top leverage opportunities */}
        {map.topThree.length > 0 && (
          <View style={{ marginBottom: 14 }}>
            <Text style={styles.sectionLabel}>
              Top {map.topThree.length} leverage{" "}
              {map.topThree.length === 1 ? "opportunity" : "opportunities"}
            </Text>
            {map.topThree.map((item, i) => (
              <View key={i} style={styles.leverageItem}>
                <Text style={styles.itemTitle}>
                  <Text style={styles.rankBadge}>{i + 1}. </Text>
                  {item.title}
                </Text>
                <Text style={styles.itemBody}>{item.rationale}</Text>
                <Text style={styles.itemMeta}>
                  Time saved: {item.timeSavedEstimate} · Stickiness:{" "}
                  {item.stickinessRationale}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.rule} />

        {/* Do not automate */}
        <View style={{ marginBottom: 14 }}>
          <Text style={styles.sectionLabel}>Do not automate yet</Text>
          <Text style={styles.doNotTitle}>{map.doNotAutomateYet.item}</Text>
          <Text style={styles.itemBody}>{map.doNotAutomateYet.reason}</Text>
        </View>

        <View style={styles.rule} />

        {/* 14-day pilot */}
        <View style={{ marginBottom: 14 }}>
          <Text style={styles.sectionLabel}>14-day pilot</Text>
          <View style={styles.pilotItem}>
            <Text style={styles.pilotText}>{map.fourteenDayPilot.suggestion}</Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              gap: 16,
              marginTop: 6,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.pilotLabel}>How to know it worked</Text>
              <Text style={{ ...styles.pilotText, fontSize: 8.5 }}>
                {map.fourteenDayPilot.howToKnowItWorked}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pilotLabel}>How to reverse it</Text>
              <Text style={{ ...styles.pilotText, fontSize: 8.5 }}>
                {map.fourteenDayPilot.reversalPath}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>Run ID: {runId}</Text>
          <Text style={styles.footerText}>
            Generated with {modelId} · {date}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
