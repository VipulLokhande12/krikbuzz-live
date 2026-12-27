package com.example.demo.config;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.example.demo.entity.Ball;
import com.example.demo.service.BallService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageHandler;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ExecutorChannelInterceptor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.util.MimeTypeUtils;

@Configuration
public class BallReplayConfig {

    private static final Pattern BALL_TOPIC_PATTERN =
            Pattern.compile("^/topic/matches/([^/?]+)/balls(?:\\?(.*))?$");

    private static final String REPLAY_HEADER = "ballReplay";

    private final ConcurrentHashMap<String, ReplayState> replayStates =
            new ConcurrentHashMap<>();

    private static class ReplayState {
        private volatile boolean replaying = true;
        private volatile int lastReplaySeq;
        private String matchId;
        private String topic;
        private final ConcurrentLinkedQueue<Message<?>> liveMessages =
                new ConcurrentLinkedQueue<>();
    }

    @Bean
    public ExecutorChannelInterceptor ballReplayInterceptor(
            @Lazy @Qualifier("clientOutboundChannel")
            MessageChannel clientOutboundChannel,
            BallService ballService,
            ObjectMapper objectMapper) {

        return new ExecutorChannelInterceptor() {

            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {

                if (Boolean.TRUE.equals(message.getHeaders().get(REPLAY_HEADER))) {
                    return message;
                }

                StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);

                if (accessor.getCommand() != null
                        && "SUBSCRIBE".equals(accessor.getCommand().name())) {

                    Matcher matcher = BALL_TOPIC_PATTERN.matcher(
                            accessor.getDestination() == null
                                    ? "" : accessor.getDestination());

                    if (matcher.matches()
                            && accessor.getSessionId() != null
                            && accessor.getSubscriptionId() != null) {

                        String key = getKey(accessor.getSessionId(), accessor.getSubscriptionId());
                        ReplayState state = new ReplayState();
                        state.matchId = URLDecoder.decode(matcher.group(1), StandardCharsets.UTF_8);
                        state.topic = "/topic/matches/" + state.matchId + "/balls";
                        state.lastReplaySeq = getSince(accessor, matcher.group(2));
                        replayStates.put(key, state);
                    }

                    return message;
                }

                if (accessor.getCommand() != null
                        && "DISCONNECT".equals(accessor.getCommand().name())) {
                    removeSession(accessor.getSessionId());
                    return message;
                }

                if (SimpMessageHeaderAccessor.getMessageType(message.getHeaders())
                        != SimpMessageType.MESSAGE) {
                    return message;
                }

                String sessionId = accessor.getSessionId();
                String subscriptionId = accessor.getSubscriptionId();
                if (sessionId == null || subscriptionId == null) {
                    return message;
                }

                ReplayState state = replayStates.get(getKey(sessionId, subscriptionId));
                if (state == null || !isSameTopic(accessor.getDestination(), state.topic)) {
                    return message;
                }

                Integer liveSeq = getBallSeq(message, objectMapper);

                synchronized (state) {
                    if (state.replaying) {
                        state.liveMessages.add(message);
                        return null;
                    }

                    if (liveSeq != null && !shouldDeliverLiveBall(liveSeq, state.lastReplaySeq)) {
                        return null;
                    }
                }

                return message;
            }

            @Override
            public void afterMessageHandled(
                    Message<?> message,
                    MessageChannel channel,
                    MessageHandler handler,
                    Exception ex) {

                if (ex != null) {
                    return;
                }

                StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);

                if (accessor.getCommand() == null
                        || !"SUBSCRIBE".equals(accessor.getCommand().name())) {
                    return;
                }

                Matcher matcher = BALL_TOPIC_PATTERN.matcher(
                        accessor.getDestination() == null
                                ? "" : accessor.getDestination());

                if (!matcher.matches()
                        || accessor.getSessionId() == null
                        || accessor.getSubscriptionId() == null) {
                    return;
                }

                String key = getKey(accessor.getSessionId(), accessor.getSubscriptionId());
                ReplayState state = replayStates.get(key);
                if (state == null) {
                    return;
                }

                try {
                    int since = getSince(accessor, matcher.group(2));
                    List<Ball> missedBalls = ballService.getBalls(state.matchId, since);

                    for (Ball ball : missedBalls) {
                        sendToSession(clientOutboundChannel, objectMapper, accessor, ball);
                        state.lastReplaySeq = Math.max(state.lastReplaySeq, ball.getSeq());
                    }

                    synchronized (state) {
                        state.replaying = false;

                        Message<?> liveMessage;
                        while ((liveMessage = state.liveMessages.poll()) != null) {
                            Integer liveSeq = getBallSeq(liveMessage, objectMapper);
                            if (liveSeq == null || shouldDeliverLiveBall(liveSeq, state.lastReplaySeq)) {
                                clientOutboundChannel.send(liveMessage);
                            }
                        }
                    }

                } catch (Exception exception) {
                    replayStates.remove(key);
                    throw new IllegalStateException("Ball replay failed", exception);
                }
            }
        };
    }

    private void removeSession(String sessionId) {
        if (sessionId == null) {
            return;
        }

        replayStates.keySet().removeIf(key -> key.startsWith(sessionId + ":"));
    }

    private String getKey(String sessionId, String subscriptionId) {
        return sessionId + ":" + subscriptionId;
    }

    private boolean isSameTopic(String destination, String topic) {
        if (destination == null) {
            return false;
        }

        Matcher matcher = BALL_TOPIC_PATTERN.matcher(destination);
        return matcher.matches() &&
                (topic.equals("/topic/matches/" + URLDecoder.decode(matcher.group(1), StandardCharsets.UTF_8) + "/balls"));
    }

    private Integer getBallSeq(Message<?> message, ObjectMapper objectMapper) {
        Object payload = message.getPayload();

        if (payload instanceof Ball ball) {
            return ball.getSeq();
        }

        try {
            byte[] bytes;
            if (payload instanceof byte[] bytePayload) {
                bytes = bytePayload;
            } else if (payload instanceof String stringPayload) {
                bytes = stringPayload.getBytes(StandardCharsets.UTF_8);
            } else {
                return null;
            }
            Ball ball = objectMapper.readValue(bytes, Ball.class);
            return ball.getSeq();
        } catch (Exception ignored) {
            return null;
        }
    }

    private Integer getSince(StompHeaderAccessor accessor, String query) {
        String sinceValue = accessor.getFirstNativeHeader("since");

        if (sinceValue == null && query != null) {
            for (String parameter : query.split("&")) {
                String[] pair = parameter.split("=", 2);
                if (pair.length == 2 && "since".equalsIgnoreCase(pair[0])) {
                    sinceValue = URLDecoder.decode(pair[1], StandardCharsets.UTF_8);
                    break;
                }
            }
        }

        if (sinceValue == null) {
            return 0;
        }

        try {
            return Math.max(Integer.parseInt(sinceValue.trim()), 0);
        } catch (NumberFormatException ex) {
            return 0;
        }
    }

    private void sendToSession(
            MessageChannel clientOutboundChannel,
            ObjectMapper objectMapper,
            StompHeaderAccessor accessor,
            Ball ball) {

        try {
            byte[] payload = objectMapper.writeValueAsBytes(ball);

            SimpMessageHeaderAccessor headers =
                    SimpMessageHeaderAccessor.create(SimpMessageType.MESSAGE);
            headers.setSessionId(accessor.getSessionId());
            headers.setSubscriptionId(accessor.getSubscriptionId());
            headers.setDestination(accessor.getDestination());
            headers.setContentType(MimeTypeUtils.APPLICATION_JSON);
            headers.setHeader(REPLAY_HEADER, true);
            headers.setLeaveMutable(true);

            Message<byte[]> replayMessage = MessageBuilder
                    .withPayload(payload)
                    .setHeaders(headers)
                    .build();

            clientOutboundChannel.send(replayMessage);

        } catch (Exception ex) {
            throw new IllegalStateException(
                    "Could not replay ball sequence " + ball.getSeq(), ex);
        }
    }

    public static boolean shouldDeliverLiveBall(Integer liveSeq, int lastReplaySeq) {
        return liveSeq == null || liveSeq > lastReplaySeq;
    }
}