export interface JoinOptions {
  name: string;
  micOn: boolean;
  camOn: boolean;
  micId: string;
  speakerId: string;
  camId: string;
}

export interface LobbyProps {
  meetingCode?: string;
  participantCount?: number;
  onJoin?: (opts: JoinOptions) => void;
  onPresent?: (opts: JoinOptions) => void;
}

export type Devices = {
  mics: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
  cams: MediaDeviceInfo[];
};


export interface TileProps {
  stream: MediaStream | null | undefined;
  name: string;
  isSelf?: boolean;
  micOff?: boolean; // override for self (instant feedback)
  camOff?: boolean; // override for self
  handRaised?: boolean;
  reaction?: string | null;
}