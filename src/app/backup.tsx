import { ArrowCounterClockwiseIcon } from 'phosphor-react-native/src/icons/ArrowCounterClockwise';
import { DownloadSimpleIcon } from 'phosphor-react-native/src/icons/DownloadSimple';
import { FileCsvIcon } from 'phosphor-react-native/src/icons/FileCsv';
import { useState } from 'react';
import { View } from 'react-native';

import { ConfirmSheet } from '@/components/confirm-sheet';
import { MetricGrid } from '@/components/metric-grid';
import { Screen } from '@/components/screen';
import { LargeTitle } from '@/components/section-header';
import { SettingGroup, SettingRow } from '@/components/setting-row';
import { TopBar } from '@/components/top-bar';
import { Text } from '@/components/ui/text';
import {
  backupFileName,
  parseBackup,
  serializeBackup,
  sessionsToCsv,
  type BackupSummary,
  type RivetBackup,
} from '@/lib/backup';
import { pickBackupText, saveTextFile } from '@/lib/backup-io';
import { plural } from '@/lib/copy';
import { formatShortDate } from '@/lib/dates';
import { useClimb } from '@/lib/store/climb';
import { useStore } from '@/lib/store/store';
import { strengthData, useStrength } from '@/lib/store/strength';

/**
 * Full local ownership: save everything as one JSON backup file, export sessions as CSV for a
 * spreadsheet or coach, or restore a backup onto this phone. Never touches a network.
 */
export default function BackupScreen() {
  const workouts = useStore((s) => s.workouts);
  const sessions = useStore((s) => s.sessions);
  const settings = useStore((s) => s.settings);
  const preferredBoard = useStore((s) => s.preferredBoard);
  const boardSetupDone = useStore((s) => s.boardSetupDone);
  const restoreHang = useStore((s) => s.restoreBackup);

  const setup = useClimb((s) => s.setup);
  const others = useClimb((s) => s.others);
  const lights = useClimb((s) => s.lights);
  const custom = useClimb((s) => s.custom);
  const log = useClimb((s) => s.log);
  const circuits = useClimb((s) => s.circuits);
  const saved = useClimb((s) => s.saved);
  const gradeScale = useClimb((s) => s.gradeScale);
  const restoreClimb = useClimb((s) => s.restoreBackup);

  const strengthSets = useStrength((s) => s.sets);
  const restoreStrength = useStrength((s) => s.restoreBackup);

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    backup: RivetBackup;
    summary: BackupSummary;
    fileName: string;
  } | null>(null);

  const onSaveBackup = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const json = serializeBackup(
        { workouts, sessions, settings, preferredBoard, boardSetupDone },
        { setup, others, lights, custom, log, circuits, saved, gradeScale },
        strengthData(useStrength.getState())
      );
      const res = await saveTextFile(backupFileName('backup'), json, 'application/json');
      if (!res.canceled) setNotice(`Backup saved to ${res.location}.`);
    } catch {
      setNotice('Could not save the backup file. Try picking another folder.');
    } finally {
      setBusy(false);
    }
  };

  const onExportCsv = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const csv = sessionsToCsv(sessions, log, settings.weightUnit);
      const res = await saveTextFile(backupFileName('sessions'), csv, 'text/csv');
      if (!res.canceled) setNotice(`Sessions exported to ${res.location}.`);
    } catch {
      setNotice('Could not export sessions. Try picking another folder.');
    } finally {
      setBusy(false);
    }
  };

  const onPickRestore = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const picked = await pickBackupText();
      if (picked.canceled) return;
      const parsed = parseBackup(picked.text);
      if (!parsed.ok) {
        setNotice(parsed.error);
        return;
      }
      setPending({ backup: parsed.backup, summary: parsed.summary, fileName: picked.name });
    } catch {
      setNotice('Could not read that file.');
    } finally {
      setBusy(false);
    }
  };

  const onConfirmRestore = () => {
    if (!pending) return;
    restoreHang(pending.backup.hang);
    restoreClimb(pending.backup.climb);
    if (pending.backup.strength) restoreStrength(pending.backup.strength);
    const { workouts: w, sessions: s, climbEntries: c, strengthSets: x } = pending.summary;
    setPending(null);
    setNotice(
      `Restored ${plural(w, 'workout')}, ${plural(s, 'session')}, ${plural(c, 'board log')}${x === undefined ? '' : `, ${plural(x, 'strength set')}`}.`
    );
  };

  return (
    <Screen header={<TopBar />} contentClassName="gap-7">
      <LargeTitle
        title="Backup & export"
        sub="Everything lives on this phone. Save a local copy before switching devices, or export your sessions as CSV."
      />

      <MetricGrid
        items={[
          { label: 'Workouts', value: String(workouts.length) },
          { label: 'Hang sessions', value: String(sessions.length) },
          { label: 'Board logs', value: String(log.length) },
          { label: 'Strength sets', value: String(strengthSets.length) },
          { label: 'Custom problems', value: String(custom.length) },
        ]}
      />

      <SettingGroup title="Export">
        <SettingRow
          icon={DownloadSimpleIcon}
          title="Save full backup"
          description="Workouts, sessions, strength log, board log and settings as JSON"
          onPress={busy ? undefined : () => void onSaveBackup()}
        />
        <SettingRow
          icon={FileCsvIcon}
          title="Export sessions (CSV)"
          description="Spreadsheet of all hangboard and board sessions"
          onPress={busy ? undefined : () => void onExportCsv()}
        />
      </SettingGroup>

      <SettingGroup title="Restore">
        <SettingRow
          icon={ArrowCounterClockwiseIcon}
          title="Restore from backup"
          description="Replaces everything on this phone with a Rivet JSON backup"
          onPress={busy ? undefined : () => void onPickRestore()}
        />
      </SettingGroup>

      {notice ? (
        <View className="rounded-3xl border border-line bg-surface px-5 py-4">
          <Text className="type-sub text-text">{notice}</Text>
        </View>
      ) : null}

      <ConfirmSheet
        open={!!pending}
        onClose={() => setPending(null)}
        title="Restore this backup?"
        body={
          pending
            ? `${pending.fileName} (${formatShortDate(pending.summary.exportedAt)})\n${plural(pending.summary.workouts, 'workout')}, ${plural(pending.summary.sessions, 'hang session')}, ${plural(pending.summary.climbEntries, 'board log')}${pending.summary.strengthSets === undefined ? '' : `, ${plural(pending.summary.strengthSets, 'strength set')}`}.\n\nThis replaces your current data on this phone.`
            : ''
        }
        safe={{ label: 'Cancel', onPress: () => setPending(null) }}
        destructive={{ label: 'Restore backup', onPress: onConfirmRestore }}
      />
    </Screen>
  );
}
