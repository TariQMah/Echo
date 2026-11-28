

import { bytesToHex } from '@noble/hashes/utils.js';
import { unpackEnvelope } from "./protocol";

export interface Envelope {
  id: string;
  payload: string;
  hopCount: number;
}

export interface ITransport {
  send(payload: Uint8Array): void;
  on(event: 'payload', callback: (data: Uint8Array, sourcePeerId?: string) => void): void;
}



export class EnvelopeDispatcher {
  private seen: Set<string> = new Set();

  private outgoingQueue: Uint8Array[] = [];

  constructor(
    private transport: ITransport, 
    private onDeliverToApp: (rawEnvelopeBytes: Uint8Array, sourcePeerId?: string) => void
  ) {
    this.transport.on('payload', (rawBytes, sourcePeerId) => this.handleIncoming(rawBytes, sourcePeerId));
  }


  public dispatchOutgoing(envelopeBytes: Uint8Array): void {
    try {
      const unpacked = unpackEnvelope(envelopeBytes);
      const envelopeIdHex = bytesToHex(unpacked.header.envelopeId);

      this.seen.add(envelopeIdHex);
      this.outgoingQueue.push(envelopeBytes);
      this.transport.send(envelopeBytes);
    } catch (error) {
      console.error('Error dispatching outgoing envelope:', error);
    }
  }


  public handleIncoming(rawEnvelopeBytes: Uint8Array, sourcePeerId?: string): boolean {

    try {
      const unpacked = unpackEnvelope(rawEnvelopeBytes);
        const envelopeIdHex = bytesToHex(unpacked.header.envelopeId);

        if (this.seen.has(envelopeIdHex)) {
          return false;
        }

        this.seen.add(envelopeIdHex);
        this.onDeliverToApp(rawEnvelopeBytes, sourcePeerId);
        return true;
    } catch (error) {
      return false;
    }
  }
}