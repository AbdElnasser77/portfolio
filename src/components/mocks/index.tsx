import type { MockId } from "@/content/types";
import { DayMock } from "./DayMock";
import { FlowMock } from "./FlowMock";
import { InboxMock } from "./InboxMock";
import { SenderMock } from "./SenderMock";

const MOCKS: Record<MockId, React.ComponentType<{ bare?: boolean }>> = { inbox: InboxMock, flow: FlowMock, sender: SenderMock, day: DayMock };

/** `bare` leaves out the coloured block around the screen, for places that are one already. */
export function Mock({ id, bare }: { id: MockId; bare?: boolean }) {
  const Screen = MOCKS[id];
  return <Screen bare={bare} />;
}
