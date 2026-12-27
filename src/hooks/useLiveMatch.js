import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { api, getErrorMessage } from "../services/api.js";
import { sortBallsBySequence } from "../utils/score.js";

const SOCKET_URL =
  import.meta.env.VITE_WS_URL ||
  `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws`;
const MAX_COMMENTARY_ITEMS = 250;

export function useLiveMatch(matchId) {
  const lastSeqRef = useRef(0);
  const [balls, setBalls] = useState([]);
  const [runTotals, setRunTotals] = useState({});
  const [connection, setConnection] = useState("connecting");
  const [error, setError] = useState("");

  useEffect(() => {
    let disposed = false;
    let connectionCount = 0;
    lastSeqRef.current = 0;
    setBalls([]);
    setRunTotals({});
    setConnection("connecting");
    setError("");

    const client = new Client({
      brokerURL: SOCKET_URL,
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      debug: () => {},
      onConnect: async () => {
        connectionCount += 1;
        if (disposed) return;
        setConnection("syncing");
        setError("");

        try {
          const { data } = await api.get(
            `/matches/${encodeURIComponent(matchId)}/balls`,
            { params: { since: lastSeqRef.current } },
          );
          if (disposed) return;
          acceptBalls(data);
        } catch (requestError) {
          if (!disposed) {
            setError(
              `Could not load missed balls: ${getErrorMessage(requestError)}`,
            );
          }
        }

        if (disposed || !client.connected) return;
        const since = lastSeqRef.current;
        client.subscribe(
          `/topic/matches/${encodeURIComponent(matchId)}/balls?since=${since}`,
          (message) => {
            try {
              acceptBalls([JSON.parse(message.body)]);
            } catch {
              setError("A live ball update could not be read.");
            }
          },
        );
        setConnection("live");
      },
      onWebSocketClose: () => {
        if (!disposed) {
          setConnection(connectionCount > 0 ? "reconnecting" : "offline");
        }
      },
      onStompError: (frame) => {
        if (!disposed) {
          setConnection("reconnecting");
          setError(frame.headers.message || "The live connection was rejected.");
        }
      },
      onWebSocketError: () => {
        if (!disposed) {
          setConnection("reconnecting");
        }
      },
    });

    function acceptBalls(incomingBalls) {
      const accepted = [];
      for (const ball of sortBallsBySequence(incomingBalls)) {
        const seq = Number(ball?.seq);
        if (!Number.isInteger(seq) || seq <= lastSeqRef.current) continue;
        lastSeqRef.current = seq;
        accepted.push(ball);
      }
      if (!accepted.length) return;

      setBalls((current) =>
        [...current, ...accepted].slice(-MAX_COMMENTARY_ITEMS),
      );
      setRunTotals((current) => {
        const next = { ...current };
        for (const ball of accepted) {
          const innings = Number(ball.innings) || 1;
          next[innings] = (next[innings] || 0) + (Number(ball.runs) || 0);
        }
        return next;
      });
    }

    client.activate();
    return () => {
      disposed = true;
      client.deactivate();
    };
  }, [matchId]);

  return { balls, runTotals, lastSeq: lastSeqRef.current, connection, error };
}
