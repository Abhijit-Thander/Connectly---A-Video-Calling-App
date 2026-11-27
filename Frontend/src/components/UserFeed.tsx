import React, { useEffect, useRef } from "react";

const UserFeed: React.FC<{ stream: MediaStream }> = ({ stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      style={{ width: "200", height: "180" }}
      muted={true}
      autoPlay
    />
  );
};

export default UserFeed;
