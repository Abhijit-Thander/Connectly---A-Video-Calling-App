// // import Peer from "peerjs";

// import { useRef, useState } from "react";

// import { Peer } from "peerjs";

// // // var peer = new Peer();

// // const peer = new Peer("someid", {
// //   host: "localhost",
// //   port: 5000,
// //   path: "/myapp",
// // });

// // console.log(peer);
// const peerInstance = useRef(null);
// const [myPeerId, setMyPeerId] = useState("");

// // 1. Connect to your custom Express PeerServer
// const peer = new Peer(undefined, {
//   host: "localhost",
//   port: 5000,
//   path: "/peerjs",
// });

// peerInstance.current = peer;

// // 2. Get your assigned Peer ID and join the Socket.IO room
// peer.on("open", (id) => {
//   setMyPeerId(id);
// });
