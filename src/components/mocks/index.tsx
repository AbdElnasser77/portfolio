import type { MockId } from "@/content/types";
import { FlowMock } from "./FlowMock";
import { InboxMock } from "./InboxMock";
import { SenderMock } from "./SenderMock";

const MOCKS = { inbox: InboxMock, flow: FlowMock, sender: SenderMock };

export function Mock({ id }: { id: MockId }) {
  const Screen = MOCKS[id];
  return <Screen />;
}
