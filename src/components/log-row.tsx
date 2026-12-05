import { ListRow } from '@/components/card';
import { BoardSprayIcon, HangboardIcon } from '@/components/training-icons';
import { DOT, sessionLine, sessionTitle } from '@/lib/copy';
import { formatTime } from '@/lib/dates';
import { FEEL_LABELS } from '@/lib/store/types';
import type { LogItem } from '@/lib/training-log';

/**
 * The one session row (Home, Log, Sessions; design/rivet/app/screens_log.py `log_row`): an icon
 * tile (Dusk for the board), the title, when and the result in words, a chevron.
 */
export function LogRow({
  item,
  dateStyle = 'relative',
  showFeel = false,
  onPress,
}: {
  item: LogItem;
  /** "Yesterday" / "Mon", or the clock time for a list grouped by day. */
  dateStyle?: 'relative' | 'time';
  /** Shows the hang session's feel grade (Sessions index; never Home). */
  showFeel?: boolean;
  onPress?: () => void;
}) {
  const climb = item.kind === 'climb';
  const base = sessionLine(
    item,
    new Date(),
    dateStyle === 'time' ? formatTime(item.at) : undefined
  );
  const sub =
    showFeel && item.kind === 'hang' && item.session.feel
      ? `${base}${DOT}${FEEL_LABELS[item.session.feel]}`
      : base;
  return (
    <ListRow
      icon={climb ? BoardSprayIcon : HangboardIcon}
      board={climb}
      title={sessionTitle(item)}
      sub={sub}
      chevron
      onPress={onPress}
    />
  );
}
