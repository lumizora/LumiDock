import { afterEach, expect, it, vi } from "vitest";
import { clearCloudRecords } from "./cloudStore";
import { EMPTY_PACKET_STATS, usePacketStore } from "./packetStore";

afterEach(() => {
  vi.unstubAllGlobals();
  usePacketStore.setState({ statsByCloud: {} });
});

it("reports a failed media cleanup even when the command resolves, and allows retry", async () => {
  const mediaClear = vi
    .fn<typeof window.commands.mediaClear>()
    .mockResolvedValueOnce({ ok: false, error: "locked" })
    .mockResolvedValue({ ok: true });
  const packetsClear = vi
    .fn<typeof window.commands.packetsClear>()
    .mockResolvedValue(EMPTY_PACKET_STATS);
  vi.stubGlobal("window", { commands: { mediaClear, packetsClear } });
  await expect(clearCloudRecords("deleted")).rejects.toThrow("locked");
  await expect(clearCloudRecords("deleted")).resolves.toBeUndefined();
  expect(mediaClear.mock.calls).toEqual([["deleted"], ["deleted"]]);
  expect(packetsClear).toHaveBeenCalledWith("deleted");
});
